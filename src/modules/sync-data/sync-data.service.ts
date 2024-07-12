import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { TaxonomyService } from '../taxonomy/taxonomy.service';
import { ArticleElasticSearchService } from '../../lib/elasticsearch/article/article.elasticsearch.service';

import { SyncDataRepository } from './sync-data.repository';

import { PostJoinTable } from '../article/entities/posts.entity';

import { httpGet } from '../../common/helper/http.helper';
import { parseHtml } from '../../common/helper/html.helper';
import { mapDbToES } from './mappings/prepare-es.mapping';

@Injectable()
export class SyncDataService {
    constructor(
        private readonly repository: SyncDataRepository,
        private readonly taxonomyService: TaxonomyService,
        private readonly elastircsearch: ArticleElasticSearchService
    ){}

    @Cron(CronExpression.EVERY_MINUTE)
    async cronPublishPostScheduled(){

        //cek data publish 
        const checkPublish = await this.repository.checkPostScheduled()

        if(checkPublish.length > 0){

            console.log(checkPublish.length + ' future post exist');
            
            let data:any[] = []
            
            for (const article of checkPublish) {
                
                const setArticlePublish = await this.mapContent(article)
                data.push(setArticlePublish)
                // sync data 
                // await this.elastircsearch.createOrUpdate(setArticlePublish)

                // await this.repository.changeStatusPublishFuturePost(article.ID)
                
            }

            return data

        }else{
            console.log('future post empty');
        }

        return []

    }

    //private function 

    private async mapContent(article: PostJoinTable){

        let [categories, tags, parentCategory] = await Promise.all([
            this.taxonomyService.getCategoriesByPostID(article.ID),
            this.taxonomyService.getTagsByPostID(article.ID),
            this.taxonomyService.getTaxonomy(article.primary_category_id)
        ])

        const parseData = await this.renderContentWordpress(article.post_name, 1)

        let renderedContent = parseData.querySelector('div#quiz-script') ? [parseData.querySelector('div#quiz-script').toString()] : [article.post_content]
        
        if(parseData.querySelector('.pages')){
            const pages = parseInt(parseData.querySelector('.pages').childNodes[0].rawText)

            if(pages > 1){
                for (let index = 2; index <= pages; index++) {
                 
                    const renderData = await this.renderContentWordpress(article.post_name, index)
    
                    if(renderData.querySelector('div#quiz-script')){
                        renderedContent.push(renderData.querySelector('div#quiz-script').toString())
                    }
    
                }
            }
        }
        
        article.rendered_content = renderedContent
        
        return await mapDbToES(article, categories.data, tags.data, parentCategory)

    }   

    private async renderContentWordpress(slug: string, index: number){
        const renderWp = await httpGet(process.env.BLOG_HOSTNAME, `render?params=${[slug, index].join(',')}`, {})
        return parseHtml(renderWp)
    }

}
