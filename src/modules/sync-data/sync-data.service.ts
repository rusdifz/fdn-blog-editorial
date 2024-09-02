import { Injectable } from '@nestjs/common';
// import { Cron, CronExpression } from '@nestjs/schedule';

import { TaxonomyService } from '../taxonomy/taxonomy.service';
import { ArticleElasticSearchService } from '../../lib/elasticsearch/article/article.elasticsearch.service';
import { googleAnalyticPopularArticle } from '../../common/helpers/google-analytic';

import { SyncDataRepository } from './sync-data.repository';

import { PostJoinTable } from '../article/entities/posts.entity';

import { httpGet } from '../../common/helpers/http';
import { parseHtml } from '../../common/helpers/html';
import { mapDbToES } from './mappings/prepare-es.mapping';
import { mapEsToArticlePopular } from '../article/mappings/article.mapping';
import { ArrangeCategoryDTO } from './dto/request.dto';

@Injectable()
export class SyncDataService {
    constructor(
        private readonly repository: SyncDataRepository,
        private readonly taxonomyService: TaxonomyService,
        private readonly elasticsearch: ArticleElasticSearchService
    ){}

    // @Cron(CronExpression.EVERY_MINUTE)
    async cronPublishPostScheduled(){

        console.log('run cronjob post scheduled');

        try {
            //cek data publish 
            const checkPublish = await this.repository.checkPostScheduled()

            if(checkPublish.length > 0){

                console.log(checkPublish.length + ' future post exist' );
                
                let articlesSchedule:any[] = []
                
                for (const article of checkPublish) {
                    
                    const setArticlePublish = await this.mapContent(article)

                    articlesSchedule.push(setArticlePublish)
                    
                    // sync data 
                    await this.elasticsearch.createOrUpdate(setArticlePublish)
                    console.log('article id '+ article.ID + ' publish ');
                    await this.repository.changeStatusPublishFuturePost(article.ID)
                    
                }

                return articlesSchedule

            }else{
                console.log('future post empty');
            }

            return []
        } catch (error) {
            console.log('error future post ', error);
            //nanti buat bot tele info error sync 
        }

    }

    // @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
    async cronPopularGoogleAnalytic(){

        console.log('run cronjob popular analytic');

        // get data GA
        const getArticleGA = await googleAnalyticPopularArticle()
        
        // //get data from ES
        let articles: any[] = []

        if (getArticleGA.length > 0) {
            
            await this.elasticsearch.resetAllPopular()

            for (const [index,slug] of getArticleGA.entries()) {
                 
                const findArticle = await this.elasticsearch.findOneForPopular(slug)
                
                if(findArticle){
                    const mapData = await mapEsToArticlePopular(findArticle, index+1)                
                    await this.elasticsearch.createOrUpdatePopular(mapData)    
                    articles.push(mapData)
                }
 
            }

            await httpGet(process.env.BLOG_HOSTNAME, '/api/clearCache?clear=all')
 
        }
        
        return articles

    }

    async rearrangeCategory(props: ArrangeCategoryDTO){
        console.log('props', props);
        
        const findArticle = await this.repository.findArticleByCategoryId(props)
        console.log('jalankan', findArticle.length);
        let articles:any[] = []

        if(findArticle.length > 0){

            for (const [index, article] of findArticle.entries()) {
                
                // console.log('article ID '+article.ID+' data ke '+(index+1));
                
                const mapArticle = await this.mapContent(article)

                articles.push(mapArticle)
                
                // sync data 
                await this.elasticsearch.createOrUpdate(mapArticle)
                
            }

        }

        return articles
        
    }

    async bulkData(category_id: number[], count: number = 10, page: number = 1){
        try {
            for (let index = page; index < count; index++) {

                console.log('page ', (index));
                
                await this.rearrangeCategory({
                    page: index, 
                    limit: 500, 
                    category_id: category_id
                })
    
            }
    
            return []
        } catch (error) {
            console.log('error', error);
            this.bulkData(category_id, count-1, page+1)
        }
    }

    //private function 
    private async mapContent(article: PostJoinTable){

        //get parent category, categories and tags article
        let [categories, tags, parentCategory] = await Promise.all([
            this.taxonomyService.getCategoriesByPostID(article.ID),
            this.taxonomyService.getTagsByPostID(article.ID),
            this.taxonomyService.getTaxonomy(article.primary_category_id)
        ])

        //render content WP
        let renderContent = await this.renderContentWordpress(article.post_name, 1)
        
        //parse data to string from WP
        article.rendered_content = renderContent.querySelector('div#quiz-script') ? [renderContent.querySelector('div#quiz-script').toString()] : [article.post_content]
        
        if(renderContent.querySelector('.pages')){
            const pages = parseInt(renderContent.querySelector('.pages').childNodes[0].rawText)

            if(pages > 1){
                for (let index = 2; index <= pages; index++) {
                 
                    renderContent = await this.renderContentWordpress(article.post_name, index)
    
                    if(renderContent.querySelector('div#quiz-script')){
                        article.rendered_content.push(renderContent.querySelector('div#quiz-script').toString())
                    }
    
                }
            }
        }
        
        return await mapDbToES(article, categories.data, tags.data, parentCategory)

    }   

    private async renderContentWordpress(slug: string, index: number){
        const renderWp = await httpGet(process.env.BLOG_HOSTNAME, `/blog/render?params=${[slug, index].join(',')}`)
        return parseHtml(renderWp)
    }

}
