import { Injectable, NotFoundException } from '@nestjs/common';

import { ArticleElasticSearchService } from 'src/lib/elasticsearch/article/article.elasticsearch.service';
import { UserHttpService } from 'src/lib/http-request/user/http-request.service';
import { ArticleHttpService } from 'src/lib/http-request/article/http-request.service';

import { SlugOrId } from 'src/common/custom-type/detail.type';
import { parseHtml } from 'src/common/helpers/html';

import { SyncDataMappingV1 } from 'src/modules/sync-data/v1/mappings/sync-data.mapping';
import { TaxonomyServiceV1 } from 'src/modules/taxonomy/v1/taxonomy.service-v1';

import { extractAudioValues, setContent } from '../helper/article.helper';

import {
  ResArticleCategoriesV1,
  ResArticleListV1,
  ResArticlePopularV1,
  ResArticleSynergyMediaV1,
  ResArticleTagsV1,
  ResArticleV1,
  ResArticleVideoBlog,
} from './dto/response.dto';
import {
  ReqGetQueryArticleListDTO,
  ReqGetQueryArticleListByTagDTO,
  ReqGetQueryArticlePopularDTO,
  ReqGetQueryArticleListByTagsDTO,
  ReqGetQueryArticleReviewPageDTO,
  ReqGetQueryArticleListByCategoryDTO,
  ReqGetQueryArticleCategoriesDTO,
  ReqGetQueryArticleListByAuthorDTO,
  ReqGetQueryArticleListByDateDTO,
  ReqGetArticleByTagBrandSlug,
  ReqGetArticleCategoryVideo,
} from './dto/request.dto';

import { ArticleMappingV1 } from './mappings/view.mapping';
import { ArticleRepository } from '../article.repository';

@Injectable()
export class ArticleServiceV1 {
  constructor(
    private readonly repository: ArticleRepository,
    private readonly mappingV1: ArticleMappingV1,
    private readonly mappingSyncDataV1: SyncDataMappingV1,
    private readonly taxonomyService: TaxonomyServiceV1,
    private readonly elasticsearch: ArticleElasticSearchService,
    private readonly userHttpService: UserHttpService,
    private readonly articleHttpService: ArticleHttpService,
  ) {}

  async getPreviewArticle(slugorid: string): Promise<ResArticleV1> {
    const isSlug = isNaN(Number(slugorid));
    const article = await this.repository.findOne({
      [isSlug ? 'post_name' : 'ID']: slugorid,
    });

    if (article) {
      const primaryCategoryId = await this.repository.findPrimaryCategoryIdPost(
        article.ID,
      );

      if (primaryCategoryId.length > 0 && primaryCategoryId[0]?.meta_value) {
        const [primaryCategory, categories, tags, thumbnail] =
          await Promise.all([
            this.taxonomyService.getTaxonomy(
              Number(primaryCategoryId[0]?.meta_value),
            ),
            this.taxonomyService.getCategoriesByPostID(article.ID),
            this.taxonomyService.getTagsByPostID(article.ID),
            this.repository.findThumbnailPost(article.ID),
          ]);

        let pages = 1;
        let currentPage = 1;

        const renderedContent = [];
        const audio = [];
        const quiz = [];

        try {
          const renderWp = await this.articleHttpService.renderArticleWordpress(
            article.post_name,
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
            renderedContent.push(article.post_content);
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
                    article.post_name,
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
        } catch (error) {
          renderedContent.push(article.post_content);
        }

        if (article.post_content.match(/\[KNR_Player id=(.+?)\]/gi)) {
          const audioIds = extractAudioValues(
            article.post_content.match(/\[KNR_Player id=(.+?)\]/gi).toString(),
          );

          audio.push(await this.repository.findAudioPost(audioIds));
        }

        if (article.post_content.match(/\[viralQuiz id=(.+?)\]/gi)) {
          // const quizIds = extractAudioValues(
          //   article.post_content.match(/\[viralQuiz id=(.+?)\]/gi).toString(),
          // );
          // quiz.push(await findQuiz(quizIds.map((x) => (isNaN(+x) ? +x : 0))))
        }

        article['guid'] = thumbnail.guid;

        const mapData = await this.mappingSyncDataV1.mapDbToES(article, {
          primary_category: primaryCategory,
          categories: categories.data,
          tags: tags.data,
          rendered_content: renderedContent.toString(),
          pages,
          current_page: currentPage,
          audio,
          quiz,
        });

        return mapData;
      }
    }

    throw new NotFoundException('Not Found');
  }

  async getArticleDetail(
    slugorid: SlugOrId,
    device: number,
  ): Promise<ResArticleV1> {
    const article = await this.elasticsearch.findOne(slugorid);

    if (!article) {
      throw new NotFoundException('Not Found');
    }

    const [content, getProfileFd] = await Promise.all([
      setContent(device == 1 ? 'ios' : 'android', article.content),
      this.userHttpService.getProfile(article.author.username),
    ]);

    article['content'] = content;

    if (getProfileFd && getProfileFd?.data?.picture?.medium) {
      article.author['image'] = getProfileFd.data.picture.medium;
    }

    if (article.seo_meta?.og?.image_meta) {
      article['seo_meta']['og']['image_meta'] = JSON.parse(
        article.seo_meta.og.image_meta,
      );
    }

    return article;
  }

  async getArticleList(
    props: ReqGetQueryArticleListDTO,
  ): Promise<{ data: ResArticleListV1[]; count: number }> {
    const searchData = await this.elasticsearch.findList(props);

    let resp = [];

    if (searchData.data.length > 0) {
      resp = await this.mappingV1.mapEsToArticleList(searchData.data);
    }

    return {
      data: resp,
      count: searchData.count,
    };
  }

  async getArticlePopular(
    props: ReqGetQueryArticlePopularDTO,
  ): Promise<ResArticlePopularV1[]> {
    const searchArticle = await this.elasticsearch.findPopular(props);
    return searchArticle.data;
  }

  async getArticleSynergyMedia(): Promise<ResArticleSynergyMediaV1[]> {
    //get data from ES Article with tags sister_site_spotlight
    const searchData = await this.elasticsearch.findSynergyMedia();

    if (searchData.length >= 2) {
      return await this.mappingV1.mapEsToArticleSynergyMedia(
        searchData.slice(0, 2),
      );
    } else if (searchData.length > 0 && searchData.length < 2) {
      const articlePopular = await this.elasticsearch.findPopular({
        page: 1,
        limit: 2 - searchData.length,
      });

      const [mapEsToSynergy, mapPopularToSynergy] = await Promise.all([
        this.mappingV1.mapEsToArticleSynergyMedia(searchData),
        articlePopular.data.length > 0
          ? this.mappingV1.mapEsPopularToArticleSynergyMedia(
              articlePopular.data,
            )
          : [],
      ]);

      const resp = [...mapEsToSynergy, ...mapPopularToSynergy];

      return resp.slice(0, 2);
    }

    const searchArticlePopular = await this.elasticsearch.findPopular({
      page: 1,
      limit: 2,
    });

    return searchArticlePopular.data.length > 0
      ? await this.mappingV1.mapEsPopularToArticleSynergyMedia(
          searchArticlePopular.data.slice(0, 2),
        )
      : [];
  }

  async getArticleListByTag(
    props: ReqGetQueryArticleListByTagDTO,
    tag_slug: string,
  ): Promise<{ data: ResArticleListV1[]; count: number }> {
    const searchArticle = await this.elasticsearch.findByTag(props, tag_slug);

    let resp = [];

    if (searchArticle.data.length > 0) {
      resp = await this.mappingV1.mapEsToArticleList(searchArticle.data);
    }

    return {
      data: resp,
      count: searchArticle.count,
    };
  }

  async getArticleListByTags(
    props: ReqGetQueryArticleListByTagsDTO,
  ): Promise<ResArticleTagsV1> {
    let resp = {};

    for (const tagSlug of props.slugs) {
      const searchArticle = await this.elasticsearch.findByTag(
        {
          page: props.page,
          limit: props.limit,
        },
        tagSlug,
      );

      resp[tagSlug] =
        searchArticle.data.length > 0
          ? await this.mappingV1.mapEsToArticleList(searchArticle.data)
          : [];
    }

    return resp;
  }

  async getArticleReviewPage(props: ReqGetQueryArticleReviewPageDTO): Promise<{
    data: ResArticleListV1[];
    count: number;
    custom_resp_empty_list: boolean;
  }> {
    const searchArticle = await this.elasticsearch.findArticleReview(props);

    let resp = [];

    if (searchArticle.data.length > 0) {
      resp = await this.mappingV1.mapEsToArticleList(searchArticle.data);
    }

    return {
      data: resp,
      count: searchArticle.count,
      custom_resp_empty_list: searchArticle.data.length === 0 ? true : false,
    };
  }

  async getArticleListByCategory(
    props: ReqGetQueryArticleListByCategoryDTO,
    category_slug: string,
  ): Promise<{
    data: ResArticleListV1[];
    count: number;
    custom_resp_empty_list: boolean;
  }> {
    const searchArticle = await this.elasticsearch.findByCategory(
      props,
      category_slug,
    );

    let resp = [];

    if (searchArticle.data.length > 0) {
      resp = await this.mappingV1.mapEsToArticleList(searchArticle.data);
    }

    return {
      data: resp,
      count: searchArticle.count,
      custom_resp_empty_list: searchArticle.data.length === 0 ? true : false,
    };
  }

  async getArticleCategories(
    props: ReqGetQueryArticleCategoriesDTO,
  ): Promise<ResArticleCategoriesV1> {
    let resp = {};

    for (const catSlug of props.slugs) {
      const searchArticle = await this.elasticsearch.findByCategory(
        {
          page: props.page,
          limit: props.limit,
        },
        catSlug,
      );

      resp[catSlug] =
        searchArticle.data.length > 0
          ? await this.mappingV1.mapEsToArticleList(searchArticle.data)
          : [];
    }

    return resp;
  }

  async getArticleListByAuthor(
    props: ReqGetQueryArticleListByAuthorDTO,
    author: string,
  ): Promise<{
    data: ResArticleListV1[];
    count: number;
    custom_resp_empty_list: boolean;
  }> {
    const searchArticle = await this.elasticsearch.findByAuthor(props, author);

    let resp = [];

    if (searchArticle.data.length > 0) {
      resp = await this.mappingV1.mapEsToArticleList(searchArticle.data);
    }

    return {
      data: resp,
      count: searchArticle.count,
      custom_resp_empty_list: searchArticle.data.length === 0 ? true : false,
    };
  }

  async getArticleListByDate(props: ReqGetQueryArticleListByDateDTO): Promise<{
    data: ResArticleListV1[];
    count: number;
    custom_resp_empty_list: boolean;
  }> {
    const searchArticle = await this.elasticsearch.findByDate(props);

    let resp = [];

    if (searchArticle.data.length > 0) {
      resp = await this.mappingV1.mapEsToArticleList(searchArticle.data);
    }

    return {
      data: resp,
      count: searchArticle.count,
      custom_resp_empty_list: searchArticle.data.length === 0 ? true : false,
    };
  }

  async getArticleByTagBrandSlug(
    props: ReqGetArticleByTagBrandSlug,
  ): Promise<{ data: any[]; count: number; resp_old: boolean }> {
    const searchArticle = await this.repository.findPostsByTagBrandSlug(
      props.brands_slug,
      props.page,
      props.limit,
    );

    const respData =
      searchArticle[0].length > 0
        ? await this.mappingV1.mapDbToResArticleBrandsSimilar(searchArticle[0])
        : [];

    return {
      data: respData,
      count: searchArticle[1],
      resp_old: true,
    };
  }

  async getArticleVideoBlog(props: ReqGetArticleCategoryVideo): Promise<{
    data: ResArticleListV1[] | ResArticleVideoBlog[];
    count: number;
  }> {
    const searchArticleVideo = await this.elasticsearch.findVideoBlog(props);

    let respData = [];

    if (searchArticleVideo.data.length > 0) {
      if (props.tag_slug) {
        respData = searchArticleVideo.data;
      } else {
        respData = await this.mappingV1.mapEsToArticleVideoBlog(
          searchArticleVideo.data,
        );
      }
    }

    return {
      data: respData,
      count: searchArticleVideo.count,
    };
  }
}
