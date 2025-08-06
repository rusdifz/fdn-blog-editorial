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
} from 'src/modules/article/interfaces/article.interface';
import { ITaxonomy } from 'src/modules/taxonomy/interfaces/taxonomy.interface';
import { TaxonomyService } from '../../taxonomy/taxonomy.service';

import { SyncDataMappingV1 } from './mappings/sync-data.mapping';
import { SyncDataRepository } from '../sync-data.repository';

@Injectable()
export class SyncDataServiceV1 {
  constructor(
    private readonly repository: SyncDataRepository,
    private readonly mappingV1: SyncDataMappingV1,
    private readonly taxonomyService: TaxonomyService,
    private readonly elasticsearch: ArticleElasticSearchService,
    private readonly googleAnalytic: GoogleAnalyticService,
    private readonly articleHttpService: ArticleHttpService,
  ) {}

  async syncPopularArticle(): Promise<IArticlePopularEditorialEs[]> {
    console.log('run cronjob popular analytic');

    // get data GA
    const getArticleGA = await this.googleAnalytic.getPopularArticle();

    // get data from ES
    let articles: IArticlePopularEditorialEs[] = [];

    if (getArticleGA.length > 0) {
      await this.elasticsearch.resetAllPopular();

      for (const [index, slug] of getArticleGA.entries()) {
        const article = await this.repository.findOnePost({
          post_status: PostStatus.PUBLISH,
          post_name: slug,
        });

        if (article) {
          const mapContent = await this.getTaxonomyThumbnailRenderContent(
            article.ID,
            article.post_name,
            article.post_content,
            true,
          );

          if (mapContent.thumbnail) {
            article['guid'] = mapContent.thumbnail;
          }

          const mapData = await this.mappingV1.mapDbToEsPopular(
            article,
            mapContent.categories,
            mapContent.tags,
            mapContent.primary_category,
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

  async syncScheduledArticle(): Promise<IArticleEditorialES[]> {
    console.log('run cronjob post scheduled');

    try {
      //cek data publish
      const checkPublish = await this.repository.findListPost({
        post_status: PostStatus.FUTURE_POST,
        post_date: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      });

      if (checkPublish.length > 0) {
        console.log(checkPublish.length + ' future post exist');
        let articlesSchedule: IArticleEditorialES[] = [];

        for (const article of checkPublish) {
          const mapContent = await this.getTaxonomyThumbnailRenderContent(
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
            mapContent.categories,
            mapContent.tags,
            mapContent.primary_category,
            mapContent.rendered_content,
            mapContent.pages,
          );

          await this.elasticsearch.createOrUpdate(setArticlePublish);
          await this.repository.changeStatusPublishFuturePost(article.ID);

          articlesSchedule.push(setArticlePublish);
        }

        return articlesSchedule;
      } else {
        console.log('future post empty');
      }

      return [];
    } catch (error) {
      console.log('error future post ', error);
      //nanti buat bot tele info error sync
    }
  }

  async syncDBToES(slugorid: SlugOrId): Promise<IArticleEditorialES> {
    console.log('-- sync data db to es running --');
    console.log(`---- article '${slugorid}' ----`);

    const isSlug = isNaN(Number(slugorid));

    const article = await this.repository.findOnePost({
      post_status: PostStatus.PUBLISH,
      [isSlug ? 'post_name' : 'ID']: slugorid,
    });

    if (article) {
      const mapContent = await this.getTaxonomyThumbnailRenderContent(
        article.ID,
        article.post_name,
        article.post_content,
        false,
      );

      if (mapContent.thumbnail) {
        article['guid'] = mapContent.thumbnail;
      }

      const mediaTag = {
        audioTags: article.post_content.match(/\[KNR_Player id=(.+?)\]/gi),
        quizTag: article.post_content.match(/\[viralQuiz id=(.+?)\]/gi),
      };

      // const mediaId = {
      //   audioIds: mediaTag.audioTags
      //     ? extractAudioValues(mediaTag.audioTags)
      //     : [],
      //   quizIds: mediaTag.quizTag
      //     ? extractAudioValues(mediaTag.quizTag)
      //     : [],
      // };

      const mapData = await this.mappingV1.mapDbToES(
        article,
        mapContent.categories,
        mapContent.tags,
        mapContent.primary_category,
        mapContent.rendered_content,
        mapContent.pages,
      );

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
  ): Promise<{
    primary_category: ITaxonomy;
    categories: ITaxonomy[];
    tags: ITaxonomy[];
    thumbnail: string;
    rendered_content: string[];
    pages: number;
  }> {
    // get image author
    //set data quiz

    //get primary category id
    //jika ada lanjut => get thumbnail, get detail primary category, tags, categories,
    //lanjut get meta user
    //lanjut jika bukan popular maka get render wp, set data audio dan quiz, pages and current pages

    const primaryCategoryId =
      await this.repository.getPrimaryCategoryId(post_id);

    if (primaryCategoryId.length > 0 && primaryCategoryId[0]?.meta_value) {
      const [primaryCategory, categories, tags, thumbnail] = await Promise.all([
        this.taxonomyService.getTaxonomy(
          Number(primaryCategoryId[0]?.meta_value),
        ),
        this.taxonomyService.getCategoriesByPostID(post_id),
        this.taxonomyService.getTagsByPostID(post_id),
        this.repository.getThumbnail(post_id),
      ]);

      const renderedContent = [];
      let pages = 1;

      if (!is_popular) {
        const renderWp = await this.articleHttpService.renderArticleWordpress(
          post_name,
          1,
        );

        const parseData = parseHtml(renderWp);

        //   [doc.rendered_content, doc.pages, doc.current_page] = await Promise.all([
        //   data.querySelector("div#quiz-script")
        //     ? data.querySelector("div#quiz-script").toString()
        //     : "",
        //   parseInt(
        //     data.querySelector(".pages").childNodes[0].rawText,
        //     parseInt(data.querySelector(".current_page").childNodes[0].rawText)
        //   ),
        // ]);

        if (parseData.querySelector('div#quiz-script')) {
          //parse data to string from WP
          renderedContent.push(
            parseData.querySelector('div#quiz-script').toString(),
          );
        } else {
          renderedContent.push(post_content);
        }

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
      }

      return {
        primary_category: primaryCategory,
        categories: categories.data,
        tags: tags.data,
        thumbnail: thumbnail.guid,
        rendered_content: renderedContent,
        pages,
      };
    }

    return null;
  }
}
