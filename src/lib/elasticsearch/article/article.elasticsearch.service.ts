import { Injectable } from '@nestjs/common';
import { ElasticsearchService } from '@nestjs/elasticsearch';

import {
  IArticlePopularEditorialEs,
  IArticleEditorialES,
} from 'src/modules/article/interfaces/article.interface';

import { ESBody, ESQuery } from '../elasticsearch.interface';
import { BaseElasticSearchRepository } from '../elasticsearch.repository';
import { ArticleElasticSearchRepository } from './article.elasticsearch.repository';
import { SlugOrId } from 'src/common/custom-type/detail.type';

import {
  ReqGetArticleCategoryVideo,
  ReqGetQueryArticleListByAuthorDTO,
  ReqGetQueryArticleListByCategoryDTO,
  ReqGetQueryArticleListByDateDTO,
  ReqGetQueryArticleListByTagDTO,
  ReqGetQueryArticleListDTO,
  ReqGetQueryArticlePopularDTO,
  ReqGetQueryArticleReviewPageDTO,
} from 'src/modules/article/v1/dto/request.dto';

@Injectable()
export class ArticleElasticSearchService extends BaseElasticSearchRepository {
  //indexing ES
  private indexEditorial = process.env.ES_INDEX_EDITORIAL;
  private indexEditorialPopular = process.env.ES_INDEX_EDITORIAL_POPULAR;
  constructor(
    elasticsearch: ElasticsearchService,
    private readonly elasticsearchRepository: ArticleElasticSearchRepository,
  ) {
    super(elasticsearch);
  }

  async createOrUpdate(data: IArticleEditorialES): Promise<any> {
    return await this.upsert(
      this.indexEditorial,
      data.id.toString(),
      'data',
      data,
    );
  }

  async createOrUpdatePopular(data: IArticlePopularEditorialEs): Promise<any> {
    return await this.upsert(
      this.indexEditorialPopular,
      data.id.toString(),
      'doc',
      data,
    );
  }

  async deleteArticleOne(id: number): Promise<void> {
    await this.delete(this.indexEditorial, id.toString(), 'data');
  }

  async resetArticlePopular() {
    const body: ESBody = {
      query: {
        match_all: {},
      },
    };

    return await this.deleteByQuery(this.indexEditorialPopular, body, 'doc');
  }

  async resetArticle() {
    const body: ESBody = {
      query: {
        match_all: {},
      },
    };

    return await this.deleteByQuery(this.indexEditorial, body, 'data');
  }

  async findOneForPopular(slug: string): Promise<IArticleEditorialES> {
    //exclude tag sponsored post
    const queryES = await this.elasticsearchRepository.queryOneForPopular(slug);

    //append query to body
    const body: ESBody = {
      query: queryES,
      size: 1,
    };

    //search data
    const search = await this.finds<IArticleEditorialES>(
      this.indexEditorial,
      body,
      'data',
    );

    return search.data.length > 0 ? search.data[0] : null;
  }

  async findOne(slugorid: SlugOrId): Promise<IArticleEditorialES> {
    if (isNaN(Number(slugorid))) {
      //by slug
      const queryES = await this.elasticsearchRepository.queryOneBySlug(
        slugorid.toString(),
      );

      //append query to body
      const body: ESBody = {
        query: queryES,
        size: 1,
      };

      //search data
      const search = await this.finds<IArticleEditorialES>(
        this.indexEditorial,
        body,
        'data',
      );

      return search.data.length > 0 ? search.data[0] : null;
    } else {
      //by id

      return await this.findById<IArticleEditorialES>(
        this.indexEditorial,
        slugorid.toString(),
        'data',
      );
    }
  }

  async findList(
    props: ReqGetQueryArticleListDTO,
  ): Promise<{ data: IArticleEditorialES[]; count: number }> {
    let queryES: ESQuery;

    if (props.search) {
      queryES = await this.elasticsearchRepository.queryListWithSearch(props);
    } else {
      queryES = await this.elasticsearchRepository.queryList(props);
    }
    //setup sort & pagination
    const [paginate, sort] = await Promise.all([
      this.paginate((props.page - 1) * props.limit, props.limit),
      this.sort(props.sort, props.order),
    ]);

    //append query, pagination & sort to body
    const esBody: ESBody = {
      query: queryES,
      ...paginate,
      ...sort,
    };

    return await this.finds<IArticleEditorialES>(
      this.indexEditorial,
      esBody,
      'data',
    );
  }

  async findPopular(
    props: ReqGetQueryArticlePopularDTO,
  ): Promise<{ data: IArticlePopularEditorialEs[]; count: number }> {
    //setup sort & pagination
    const [paginate, sort] = await Promise.all([
      this.paginate((props.page - 1) * props.limit, props.limit),
      this.sort('sort', 'ASC'),
    ]);

    //append query, pagination & sort to body
    const esBody: ESBody = {
      ...paginate,
      ...sort,
    };

    return await this.finds<IArticlePopularEditorialEs>(
      this.indexEditorialPopular,
      esBody,
      'data',
    );
  }

  async findSynergyMedia(): Promise<IArticleEditorialES[]> {
    const page = 1;
    const limit = 2;

    const queryES = await this.elasticsearchRepository.querySynergyMedia();

    const [paginate, sort] = await Promise.all([
      this.paginate((page - 1) * limit, limit),
      this.sort('updated_at.keyword', 'DESC'),
    ]);

    //append query, pagination & sort to body
    const esBody: ESBody = {
      query: queryES,
      ...paginate,
      ...sort,
    };

    //search data
    const search = await this.finds<IArticleEditorialES>(
      this.indexEditorial,
      esBody,
      'data',
    );

    return search.data;
  }

  async findByTag(
    props: ReqGetQueryArticleListByTagDTO,
    tag_slug: string,
  ): Promise<{ data: IArticleEditorialES[]; count: number }> {
    const queryES = await this.elasticsearchRepository.queryTagSlug(tag_slug);

    //setup sort & pagination
    const [paginate, sort] = await Promise.all([
      this.paginate((props.page - 1) * props.limit, props.limit),
      this.sort(props.sort, props.order),
    ]);

    //append query, pagination & sort to body
    const esBody: ESBody = {
      query: queryES,
      ...paginate,
      ...sort,
    };

    return await this.finds<IArticleEditorialES>(
      this.indexEditorial,
      esBody,
      'data',
    );
  }

  async findArticleReview(
    props: ReqGetQueryArticleReviewPageDTO,
  ): Promise<{ data: IArticleEditorialES[]; count: number }> {
    const queryES =
      await this.elasticsearchRepository.queryArticleReview(props);

    //setup sort & pagination
    const [paginate, sort] = await Promise.all([
      this.paginate((props.page - 1) * props.limit, props.limit),
      this.sort(props.sort, props.order),
    ]);

    //append query, pagination & sort to body
    const esBody: ESBody = {
      query: queryES,
      ...paginate,
      ...sort,
    };

    if (props.search && props.search !== '') {
      delete esBody.sort;
    }

    return await this.finds<IArticleEditorialES>(
      this.indexEditorial,
      esBody,
      'data',
    );
  }

  async findByCategory(
    props: ReqGetQueryArticleListByCategoryDTO,
    category_slug: string,
  ): Promise<{ data: IArticleEditorialES[]; count: number }> {
    const queryES = await this.elasticsearchRepository.queryCategorySlug(
      props,
      category_slug,
    );

    //setup sort & pagination
    const [paginate, sort] = await Promise.all([
      this.paginate((props.page - 1) * props.limit, props.limit),
      this.sort(props.sort, props.order),
    ]);

    //append query, pagination & sort to body
    const esBody: ESBody = {
      query: queryES,
      ...paginate,
      ...sort,
    };

    return await this.finds<IArticleEditorialES>(
      this.indexEditorial,
      esBody,
      'data',
    );
  }

  async findByAuthor(
    props: ReqGetQueryArticleListByAuthorDTO,
    author: string,
  ): Promise<{ data: IArticleEditorialES[]; count: number }> {
    const queryES = await this.elasticsearchRepository.queryByAuthor(
      props,
      author,
    );

    //setup sort & pagination
    const [paginate, sort] = await Promise.all([
      this.paginate((props.page - 1) * props.limit, props.limit),
      this.sort(props.sort, props.order),
    ]);

    //append query, pagination & sort to body
    const esBody: ESBody = {
      query: queryES,
      ...paginate,
      ...sort,
    };

    return await this.finds<IArticleEditorialES>(
      this.indexEditorial,
      esBody,
      'data',
    );
  }

  async findByDate(
    props: ReqGetQueryArticleListByDateDTO,
  ): Promise<{ data: IArticleEditorialES[]; count: number }> {
    const queryES = await this.elasticsearchRepository.queryByDate(props);

    //setup sort & pagination
    const [paginate, sort] = await Promise.all([
      this.paginate((props.page - 1) * props.limit, props.limit),
      this.sort(props.sort, 'ASC'),
    ]);

    //append query, pagination & sort to body
    const esBody: ESBody = {
      query: queryES,
      ...paginate,
      ...sort,
    };

    return await this.finds<IArticleEditorialES>(
      this.indexEditorial,
      esBody,
      'data',
    );
  }

  async findVideoBlog(
    props: ReqGetArticleCategoryVideo,
  ): Promise<{ data: IArticleEditorialES[]; count: number }> {
    const queryES = await this.elasticsearchRepository.queryVideoBlog(props);

    //setup sort & pagination
    const [paginate, sort] = await Promise.all([
      this.paginate((props.page - 1) * props.limit, props.limit),
      this.sort('id', 'DESC'),
    ]);

    //append query, pagination & sort to body
    const esBody: ESBody = {
      query: queryES,
      ...paginate,
      ...sort,
    };

    return await this.finds<IArticleEditorialES>(
      this.indexEditorial,
      esBody,
      'data',
    );
  }
}
