import { Injectable } from '@nestjs/common';

import { PostStatus } from 'src/common/enums/posts.enum';
import { dayjs } from 'src/common/helpers/date';
import { parseHtml } from 'src/common/helpers/html';
import { SlugOrId } from 'src/common/custom-type/detail.type';

import { ArticleElasticSearchService } from 'src/lib/elasticsearch/article/article.elasticsearch.service';
import { ArticleHttpService } from 'src/lib/http-request/article/http-request.service';
import { GoogleAnalyticService } from 'src/lib/google-analytic/google-analytic.service';

import {
  IArticleEditorialES,
  IArticlePopularEditorialEs,
  MapDataContent,
} from 'src/modules/article/interfaces/article.interface';

import { TaxonomyServiceV1 } from '../../taxonomy/v1/taxonomy.service-v1';

import { SyncDataMappingV1 } from './mappings/sync-data.mapping';
import { SyncDataRepository } from '../sync-data.repository';
import { extractAudioValues } from 'src/modules/article/helper/article.helper';

@Injectable()
export class SyncDataServiceV1 {
  constructor(
    private readonly repository: SyncDataRepository,
    private readonly mappingV1: SyncDataMappingV1,
    private readonly taxonomyService: TaxonomyServiceV1,
    private readonly elasticsearch: ArticleElasticSearchService,
    private readonly googleAnalytic: GoogleAnalyticService,
    private readonly articleHttpService: ArticleHttpService,
  ) {}

  async syncPopularArticle(): Promise<IArticlePopularEditorialEs[]> {
    console.log('run cronjob popular analytic'); //=> nanti ganti logger

    // get data GA
    const getArticleGA = await this.googleAnalytic.getPopularArticle();

    // get data from ES
    let articles: IArticlePopularEditorialEs[] = [];

    if (getArticleGA.length > 0) {
      await this.elasticsearch.resetArticlePopular();

      for (const [index, slug] of getArticleGA.entries()) {
        const findArticle = await this.elasticsearch.findOneForPopular(slug);

        if (findArticle) {
          const mapData = await this.mappingV1.mapToEsPopular(
            findArticle,
            index + 1,
          );
          await this.elasticsearch.createOrUpdatePopular(mapData);
          articles.push(mapData);
        }

        const article = await this.repository.findPost({
          post_status: PostStatus.PUBLISH,
          post_name: slug,
        });

        if (article) {
          const mapContent = await this.mapDataContent(
            article.ID,
            article.post_name,
            article.post_content,
            true,
          );

          if (mapContent.thumbnail) {
            article['guid'] = mapContent.thumbnail;
          }

          mapContent.tags;
          const mapData = await this.mappingV1.mapDbToEsPopular(
            article,
            mapContent.categories,
            index + 1,
          );

          await this.elasticsearch.createOrUpdatePopular(mapData);

          articles.push(mapData);
        }
      }

      await this.articleHttpService.clearCacheFe();
    }

    return articles;
  }

  async syncScheduledArticle(): Promise<void> {
    console.log('run cronjob post scheduled');

    try {
      //cek data publish
      const checkPublish = await this.repository.findPostList({
        post_status: PostStatus.FUTURE_POST,
        post_date: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      });

      if (checkPublish.length > 0) {
        console.log(checkPublish.length + ' future post exist');
        let articlesSchedule: IArticleEditorialES[] = [];

        for (const article of checkPublish) {
          const mapContent = await this.mapDataContent(
            article.ID,
            article.post_name,
            article.post_content,
            false,
          );

          if (mapContent.thumbnail) {
            article['guid'] = mapContent.thumbnail;
          }

          const setArticlePublish = await this.mappingV1.mapDbToES(
            article,
            mapContent,
          );

          await this.elasticsearch.createOrUpdate(setArticlePublish);
          await this.repository.changeStatusPublishFuturePost(article.ID);

          articlesSchedule.push(setArticlePublish);
        }

        console.log('article scheduled ', articlesSchedule);
      } else {
        console.log('future post empty');
      }
    } catch (error) {
      console.log('error future post ', error);
      //nanti buat bot tele info error sync
    }
  }

  async syncArticleBySlugOrId(
    slugorid: SlugOrId,
  ): Promise<IArticleEditorialES> {
    console.log('-- sync data db to es running --');
    console.log(`---- article '${slugorid}' ----`);

    const isSlug = isNaN(Number(slugorid));

    const article = await this.repository.findPost({
      post_status: PostStatus.PUBLISH,
      [isSlug ? 'post_name' : 'ID']: slugorid,
    });

    if (article) {
      const mapContent = await this.mapDataContent(
        article.ID,
        article.post_name,
        article.post_content,
        false,
      );

      if (mapContent.thumbnail) {
        article['guid'] = mapContent.thumbnail;
      }

      const mapData = await this.mappingV1.mapDbToES(article, mapContent);

      await this.elasticsearch.createOrUpdate(mapData);

      return mapData;
    }
    return null;
  }

  private async mapDataContent(
    post_id: number,
    post_name: string,
    post_content: string,
    is_popular: boolean,
  ): Promise<MapDataContent> {
    const primaryCategoryId =
      await this.repository.findPrimaryCategoryIdPost(post_id);

    if (primaryCategoryId.length > 0 && primaryCategoryId[0]?.meta_value) {
      const [primaryCategory, categories, tags, thumbnail] = await Promise.all([
        this.taxonomyService.getTaxonomy(
          Number(primaryCategoryId[0]?.meta_value),
        ),
        this.taxonomyService.getCategoriesByPostID(post_id),
        this.taxonomyService.getTagsByPostID(post_id),
        this.repository.findThumbnailPost(post_id),
      ]);

      const renderedContent = [];
      let pages = 1;
      let currentPage = 1;
      let audio = null;

      if (!is_popular) {
        const renderWp = await this.articleHttpService.renderArticleWordpress(
          post_name,
          1,
        );

        const parseData = parseHtml(renderWp);

        //setup rendered content
        if (parseData.querySelector('div#quiz-script')) {
          //parse data to string from WP
          renderedContent.push(
            parseData.querySelector('div#quiz-script').toString(),
          );
        } else {
          renderedContent.push(post_content);
        }

        //setup pages content
        if (parseData.querySelector('.pages')) {
          pages = parseInt(
            parseData.querySelector('.pages').childNodes[0].rawText,
          );

          if (pages > 1) {
            for (let index = 2; index <= pages; index++) {
              const renderWpPages =
                await this.articleHttpService.renderArticleWordpress(
                  post_name,
                  index,
                );
              const parseDataPages = parseHtml(renderWpPages);

              if (parseDataPages.querySelector('div#quiz-script')) {
                renderedContent.push(
                  parseDataPages.querySelector('div#quiz-script').toString(),
                );
              }
            }
          }
        }

        //setup current page content
        currentPage = parseInt(
          parseData.querySelector('.current_page').childNodes[0].rawText,
        );

        const mediaTag = {
          audioTags: post_content.match(/\[KNR_Player id=(.+?)\]/gi),
          quizTag: post_content.match(/\[viralQuiz id=(.+?)\]/gi),
        };

        const mediaId = {
          audioIds: mediaTag.audioTags
            ? extractAudioValues(mediaTag.audioTags.toString())
            : [],
          quizIds: mediaTag.quizTag
            ? extractAudioValues(mediaTag.quizTag.toString())
            : [],
        };

        audio =
          mediaId.audioIds.length > 0
            ? await this.repository.findAudioPost(mediaId.audioIds)
            : [];
      }

      return {
        primary_category: primaryCategory,
        categories: categories.data,
        tags: tags.data,
        thumbnail: thumbnail.guid,
        rendered_content: renderedContent,
        pages,
        current_page: currentPage,
        audio,
      };
    }

    return null;
  }
}
