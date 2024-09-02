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

    async queryOneForPopular(slug: string): Promise<ESQuery>{

        const query:ESQuery = {
            bool: {
                must: [{
                    match_phrase: {
                        slug: slug
                    }
                }],
                must_not: [
                    {
                        term: {
                            "tag_slugs": "sponsored_post"
                        }
                    },
                    {
                        term: {
                            "category_slugs": "sponsored_post"
                        }
                    }
                ]
            }
        }

        return query

    }

}
