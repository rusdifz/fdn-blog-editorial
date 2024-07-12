import { Injectable } from '@nestjs/common';
import { ElasticsearchService } from "@nestjs/elasticsearch";

import { BaseElasticSearchRepository } from '../elasticsearch.repository';
import { ArticleElasticSearchRepository } from './article.elasticsearch.repository';

import { IEditorialES } from 'src/modules/article/interfaces/article.interface';

@Injectable()
export class ArticleElasticSearchService extends BaseElasticSearchRepository{
    //indexing ES
    private indexMommiesdaily = process.env.ES_INDEX_MOMMIESDAILY
    constructor(
        elasticsearch: ElasticsearchService,
        private readonly esArticle: ArticleElasticSearchRepository
    ) {
        super(
            elasticsearch
        )
    }

    async createOrUpdate(data:IEditorialES):Promise<any>{
        return await this.upsert(this.indexMommiesdaily, data.id.toString(), 'data', data)
    }

    async findOneBySlug(slug: string):Promise<IEditorialES>{
        
        const queryES = await this.esArticle.queryOneBySlug(slug)

        //append query to body
        const body: any = {
            query: queryES,
            size: 1
        }
        
        //search data
        const search = await this.finds<IEditorialES>(this.indexMommiesdaily, body, 'data')    

        return search.data.length > 0 ? search.data[0] : null
       
    }


}
