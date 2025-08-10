import { Injectable, NotFoundException } from '@nestjs/common';

import { ArticleElasticSearchService } from 'src/lib/elasticsearch/article/article.elasticsearch.service';

import { UserHttpService } from 'src/lib/http-request/user/http-request.service';

import { SlugOrId } from 'src/common/custom-type/detail.type';

import { setContent } from '../helper/article.helper';
import { ResArticleListV1, ResArticleV1 } from './dto/response.dto';
import { ReqQueryArticleListDTO } from './dto/request.dto';
import { HeadersDTO } from 'src/common/dto/headers.dto';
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
    props: ReqQueryArticleListDTO,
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
}
