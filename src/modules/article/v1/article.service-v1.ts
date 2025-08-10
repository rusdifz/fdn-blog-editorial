import { Injectable, NotFoundException } from '@nestjs/common';

import { ArticleElasticSearchService } from 'src/lib/elasticsearch/article/article.elasticsearch.service';
import { UserHttpService } from 'src/lib/http-request/user/http-request.service';

import { SlugOrId } from 'src/common/custom-type/detail.type';

import { setContent } from '../helper/article.helper';
import {
  ResArticleCategoriesV1,
  ResArticleListV1,
  ResArticlePopularV1,
  ResArticleSynergyMediaV1,
  ResArticleTagsV1,
  ResArticleV1,
} from './dto/response.dto';
import {
  ReqGetQueryArticleListDTO,
  ReqGetQueryArticleListByTagDTO,
  ReqGetQueryArticlePopularDTO,
  ReqGetQueryArticleListByTagsDTO,
  ReqGetQueryArticleReviewPageDTO,
  ReqGetQueryArticleListByCategoryDTO,
  ReqGetQueryArticleCategoriesDTO,
} from './dto/request.dto';

import { ArticleMappingV1 } from './mappings/view.mapping';

@Injectable()
export class ArticleServiceV1 {
  constructor(
    private readonly mappingV1: ArticleMappingV1,
    private readonly elasticsearch: ArticleElasticSearchService,
    private readonly userHttpService: UserHttpService,
  ) {}

  async getArticleDetail(
    slugorid: SlugOrId,
    device: number,
  ): Promise<ResArticleV1> {
    const article = await this.elasticsearch.findOne(slugorid);

    if (!article) {
      throw new NotFoundException('Not Found');
    }

    article['content'] = setContent(
      device == 1 ? 'ios' : 'android',
      article.content,
    );

    const getProfileFd = await this.userHttpService.getProfile(
      article.author.username,
    );

    if (getProfileFd && getProfileFd?.data?.picture?.medium) {
      article.author['image'] = getProfileFd.data.picture.medium;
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
}
