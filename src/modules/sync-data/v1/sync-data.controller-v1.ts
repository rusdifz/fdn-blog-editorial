import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { HeaderGuard } from 'src/middleware/guard/header.guard';

import { SlugOrId } from 'src/common/custom-type/detail.type';
import { CommonHeaders } from 'src/common/decorators/header.decorator';

import { SyncDataServiceV1 } from './sync-data.service-v1';

// @Controller('sync-data')
@Controller({ path: 'article/sync', version: '1' })
@ApiTags('Sync Data')
export class SyncDataControllerV1 {
  constructor(private readonly service: SyncDataServiceV1) {}

  @ApiOperation({
    summary: 'Endpoint Sync Scheduled Article to Elasticsearch',
    description: 'Endpoint Sync Scheduled Article  to Elasticsearch',
  })
  @Get('future-post')
  async cronPublishPostScheduled() {
    return await this.service.syncScheduledArticle();
  }

  @ApiOperation({
    summary: 'Endpoint Sync Popular Article to Elasticsearch',
    description: 'Endpoint Sync Popular Article to Elasticsearch',
  })
  @Get('popular')
  async cronPopularGA() {
    return await this.service.syncPopularArticle();
  }

  //sync per slug or id
  @ApiOperation({
    summary: 'Endpoint Sync Article to Elasticsearch',
    description: 'Endpoint Sync Article to Elasticsearch by Slug or Id',
  })
  // @ApiOkResponse(swgSyncDataArticleV1OK)
  @CommonHeaders()
  @UseGuards(HeaderGuard)
  @Get('article/:slug_or_id')
  async syncDbToEsArticle(@Param(':slug_or_id') slugorid: SlugOrId) {
    return await this.service.syncDBToES(slugorid);
  }
}
