import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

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
import { QueryListSyncData, ReqBodyWebhookWordpress } from './dto/request.dto';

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
      }

      await this.articleHttpService.clearCacheFe();
    }

    return articles;
  }

  async syncScheduledArticle(): Promise<boolean> {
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

          if (mapContent) {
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
        }

        console.log('article scheduled ', articlesSchedule);
      } else {
        console.log('future post empty');
      }
      return true;
    } catch (error) {
      console.log('error future post ', error);
      //nanti buat bot tele info error sync
      return false;
    }
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async cronSyncArticleMapNew(): Promise<boolean> {
    console.log('run cronjob SyncArticleMapNew');

    try {
      //cek data publish
      const checkPublish = await this.repository.findPostList({
        post_status: PostStatus.PUBLISH,
        page: 1,
        limit: 50,
      });

      if (checkPublish.length > 0) {
        console.log(
          checkPublish.length + ' run cronjob SyncArticleMapNew exist',
        );
        let articlesSchedule: IArticleEditorialES[] = [];

        for (const article of checkPublish) {
          const mapContent = await this.mapDataContent(
            article.ID,
            article.post_name,
            article.post_content,
            false,
          );

          if (mapContent) {
            if (mapContent.thumbnail) {
              article['guid'] = mapContent.thumbnail;
            }

            const setArticlePublish = await this.mappingV1.mapDbToES(
              article,
              mapContent,
            );

            await this.elasticsearch.createOrUpdate(setArticlePublish);
            await this.repository.changeStatusDoneSyncElasticsearchToMapNew(
              article.ID,
            );

            articlesSchedule.push(setArticlePublish);
          }
        }

        console.log('run cronjob SyncArticleMapNew', articlesSchedule.length);
      } else {
        console.log('future post empty');
      }

      return true;
    } catch (error) {
      console.log('error future post ', error);
      //nanti buat bot tele info error sync
      return false;
    }
  }

  async webhookWordpressUpsert(body: ReqBodyWebhookWordpress): Promise<void> {
    const postId =
      body.post.post_parent > 0 ? body.post.post_parent : body.post_id;

    if (body.post.post_status != 'publish') {
      await this.elasticsearch.deleteArticleOne(postId);
    } else {
      await this.syncArticleBySlugOrId(postId);
    }
  }

  async webhookWordpressDelete(body: ReqBodyWebhookWordpress): Promise<void> {
    const postId =
      body.post.post_parent > 0 ? body.post.post_parent : body.post_id;

    await this.elasticsearch.deleteArticleOne(postId);
  }

  async syncArticleBulk(
    props: QueryListSyncData,
  ): Promise<IArticleEditorialES[]> {
    try {
      //cek data publish
      props.post_status = PostStatus.PUBLISH;
      const findArticle = await this.repository.findPostList(props);

      if (findArticle.length > 0) {
        let articles: IArticleEditorialES[] = [];

        for (const article of findArticle) {
          console.log('article ID ' + article.ID + ' Has content ');

          const mapContent = await this.mapDataContent(
            article.ID,
            article.post_name,
            article.post_content,
            false,
          );

          if (mapContent) {
            if (mapContent.thumbnail) {
              article['guid'] = mapContent.thumbnail;
            }

            const setArticlePublish = await this.mappingV1.mapDbToES(
              article,
              mapContent,
            );

            await this.elasticsearch.createOrUpdate(setArticlePublish);

            articles.push(setArticlePublish);
          }
        }

        return articles;
      }

      return [];
    } catch (error) {
      throw new Error(`Error syncing article bulk: ${error}`);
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

      if (mapContent) {
        if (mapContent?.thumbnail) {
          article['guid'] = mapContent.thumbnail;
        }

        const mapData = await this.mappingV1.mapDbToES(article, mapContent);

        await this.elasticsearch.createOrUpdate(mapData);

        return mapData;
      }
    }
    // await this.elasticsearch.resetArticle();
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

    const [primaryCategory, categories, tags, thumbnail] = await Promise.all([
      this.taxonomyService.getTaxonomy(
        primaryCategoryId.length > 0
          ? Number(primaryCategoryId[0].meta_value)
          : 0,
      ),
      this.taxonomyService.getCategoriesByPostID(post_id),
      this.taxonomyService.getTagsByPostID(post_id),
      this.repository.findThumbnailPost(post_id),
    ]);

    let pages = 1;
    let currentPage = 1;

    const renderedContent = [];
    const audio = [];
    const quiz = [];

    if (!is_popular) {
      try {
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
            parseData.querySelector('.pages')?.childNodes[0]?.rawText,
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
        if (parseData.querySelector('.current_page')) {
          currentPage = parseInt(
            parseData.querySelector('.current_page')?.childNodes[0]?.rawText,
          );
        }
      } catch (error) {
        renderedContent.push(post_content);
      }

      if (post_content.match(/\[KNR_Player id=(.+?)\]/gi)) {
        const audioIds = extractAudioValues(
          post_content.match(/\[KNR_Player id=(.+?)\]/gi).toString(),
        );

        const getAudio = await this.repository.findAudioPost(audioIds);

        audio.push(getAudio);
      }

      if (post_content.match(/\[viralQuiz id=(.+?)\]/gi)) {
        const quizIds = extractAudioValues(
          post_content.match(/\[viralQuiz id=(.+?)\]/gi).toString(),
        );
        // quiz.push(await findQuiz(quizIds.map((x) => (isNaN(+x) ? +x : 0))))
      }

      return {
        primary_category: primaryCategory,
        categories: categories.data,
        tags: tags.data,
        thumbnail: thumbnail?.guid ?? '',
        rendered_content: renderedContent.toString(),
        pages,
        current_page: currentPage,
        audio,
        quiz,
      };
    }

    return null;
  }
}
