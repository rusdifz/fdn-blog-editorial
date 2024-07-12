import {  ESQuery } from '../elasticsearch.interface'

export class ArticleElasticSearchRepository {
    constructor(){}

    async queryOneBySlug(slug: string): Promise<ESQuery>{

        const query:ESQuery = {
            match_phrase: {
                slug: slug
            }
        }

        return query

    }

}
