import { Injectable } from '@nestjs/common';
import { ElasticsearchService } from "@nestjs/elasticsearch";

import { BaseElasticSearchRepository } from '../elasticsearch.repository';
import { ArticleElasticSearchRepository } from './article.elasticsearch.repository';

import { IArticlePopularEditorialEs, IArticleEditorialES} from '../../../modules/article/interfaces/article.interface';
import { ESBody } from '../elasticsearch.interface';

@Injectable()
export class ArticleElasticSearchService extends BaseElasticSearchRepository{
    //indexing ES
    private indexEditorial = process.env.ES_INDEX_EDITORIAL
    private indexEditorialPopular = process.env.ES_INDEX_EDITORIAL_POPULAR
    constructor(
        elasticsearch: ElasticsearchService,
        private readonly esArticle: ArticleElasticSearchRepository
    ) {
        super(
            elasticsearch
        )
    }

    async createOrUpdate(data:IArticleEditorialES):Promise<any>{        
        return await this.upsert(this.indexEditorial, data.id.toString(), 'data', data)
    }

    async createOrUpdatePopular(data: IArticlePopularEditorialEs):Promise<any>{        
        return await this.upsert(this.indexEditorialPopular, data.id.toString(), 'doc', data)
    }

    async findOneBySlug(slug: string):Promise<IArticleEditorialES>{
        
        const queryES = await this.esArticle.queryOneBySlug(slug)

        //append query to body
        const body: any = {
            query: queryES,
            size: 1
        }
        
        //search data
        const search = await this.finds<IArticleEditorialES>(this.indexEditorial, body, 'data')    

        return search.data.length > 0 ? search.data[0] : null
       
    }

    async findOneForPopular(slug: string):Promise<IArticleEditorialES>{
        //exclude tag sponsored post
        const queryES = await this.esArticle.queryOneForPopular(slug)

        //append query to body
        const body: any = {
            query: queryES,
            size: 1
        }
        
        //search data
        const search = await this.finds<IArticleEditorialES>(this.indexEditorial, body, 'data')    

        return search.data.length > 0 ? search.data[0] : null
       
    }


    async resetAllPopular(){

        const body: ESBody = {
            query: {
                match_all: {}
            }
        }

        return await this.deleteByQuery(this.indexEditorialPopular, body, 'doc')

    }


}
