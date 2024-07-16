import { 
    Controller,
    Get,
    Post,
    Body,
    Param 
} from '@nestjs/common';

import { SyncDataService } from './sync-data.service';

@Controller('sync-data')
export class SyncDataController {
    constructor(
        private readonly service: SyncDataService
    ){}

    @Get('future-post')
    async cronPublishPostScheduled(){
        return await this.service.cronPublishPostScheduled()
    }

    // @Get('popular')
    // async cronPopularGA(){
    //     return await this.service.cronPopularGoogleAnalytic()
    // }
}
