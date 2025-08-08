import { Injectable, NotFoundException } from '@nestjs/common';

import { ArticleElasticSearchService } from 'src/lib/elasticsearch/article/article.elasticsearch.service';

import { SlugOrId } from 'src/common/custom-type/detail.type';

import { ResArticleDetail } from './dto/response.dto';


@Injectable()
export class ArticleServiceV1 {
  constructor(
    private readonly elasticsearch: ArticleElasticSearchService,
  ) {}

  async getArticleDetail(slugorid: SlugOrId): Promise<ResArticleDetail> {

    //  setContent(os, doc.content),
    //  get author

    
    const article = await this.elasticsearch.findOneBySlug(slugorid.toString())

    if(!article){
      throw new NotFoundException('Not Found');
    }

    return
  }
}
// const article = await this.elasticsearch.getArticle(props);

//     if (!article) {
//       throw new NotFoundException('Not Found');
//     }

//     return await this.articleMappingV1.mapEStoArticleV1(article);
