import { 
    Controller,
    Get,
    Param, 
    Query
} from '@nestjs/common';

import { SyncDataService } from './sync-data.service';
import { ArrangeCategoryDTO } from './dto/request.dto';

@Controller('sync-data')
export class SyncDataController {
    constructor(
        private readonly service: SyncDataService
    ){}

    @Get('future-post')
    async cronPublishPostScheduled(){
        return await this.service.cronPublishPostScheduled()
    }

    @Get('popular')
    async cronPopularGA(){
        return await this.service.cronPopularGoogleAnalytic()
    }

    @Get('article/:post_id')
    async syncDbToEsArticle(@Param('post_id') post_id: string){
        // return await this.service.rearrangeCategory(Number(post_id))
    }

    @Get('category')
    async reArrangeCategory(@Query() query: ArrangeCategoryDTO){
        // return await this.service.rearrangeCategory(query)
        // return await this.service.bulkData(query.category_id)
    }

}
