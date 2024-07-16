import { Injectable } from '@nestjs/common';

import { BaseGoogleAnalyticRepository } from '../google-analytic.repository';

@Injectable()
export class ArticleGoogleAnalyticService {
    constructor(
        private readonly repository: BaseGoogleAnalyticRepository
    ){}

    async get(){
        return
    }

    async getPopulars(){

        const ids = "ga:57609423"
        const filters = "ga:pagePath=@/blog/"
        
        const populars = await this.repository.findPopularsFromGoogleAnalytics(ids, filters)
        console.log('popular', populars);
        
        let slugs:any[] = []

        if(populars.length>0){
            for (const item of populars) {
                let slug = item[0].split('/') 
                slug = slug[slug.length-1].replace(/\?amp=1/g, '')
                slugs.push(slug)   
            }
        }

        return slugs

    }

}
