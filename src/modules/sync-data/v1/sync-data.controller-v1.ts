import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { HeaderGuard } from 'src/middleware/guard/header.guard';

import { SlugOrId } from 'src/common/custom-type/detail.type';
import { CommonHeaders } from 'src/common/decorators/header.decorator';

import { SyncDataServiceV1 } from './sync-data.service-v1';
import { QueryListSyncData, ReqBodyWebhookWordpress } from './dto/request.dto';
import {
  swgSyncDataArticleBulkV1OK,
  swgSyncDataArticleV1OK,
} from './swaggers/endpoint.swagger';

// @Controller('sync-data')
@Controller({ path: 'sync/article', version: '1' })
@ApiTags('Sync Data')
export class SyncDataControllerV1 {
  constructor(private readonly service: SyncDataServiceV1) {}

  @ApiOperation({
    summary: 'Endpoint cronjob Sync Scheduled Article to Elasticsearch',
    description: 'Endpoint cronjob Sync Scheduled Article to Elasticsearch',
  })
  @Get('cron/future-post')
  async cronPublishPostScheduled() {
    await this.service.syncScheduledArticle();
  }

  @ApiOperation({
    summary: 'Endpoint cronjob Sync Scheduled Article to Elasticsearch',
    description: 'Endpoint cronjob Sync Scheduled Article to Elasticsearch',
  })
  @Get('cron/sync-bulk-model-new')
  async cronSyncBulkModelNew() {
    return await this.service.cronSyncArticleMapNew();
  }

  @ApiOperation({
    summary: 'Endpoint cronjob Popular Article to Elasticsearch',
    description: 'Endpoint cronjob Popular Article to Elasticsearch',
  })
  @Get('cron/popular')
  async cronPopularGA() {
    return await this.service.syncPopularArticle();
  }

  //sync per slug or id
  @ApiOperation({
    summary: 'Endpoint Sync Article to Elasticsearch',
    description: 'Endpoint Sync Article to Elasticsearch by Slug or Id',
  })
  @ApiOkResponse(swgSyncDataArticleV1OK)
  @CommonHeaders()
  @UseGuards(HeaderGuard)
  @Get(':slug_or_id')
  async syncDbToEsArticle(@Param('slug_or_id') slugorid: SlugOrId) {
    return await this.service.syncArticleBySlugOrId(slugorid);
  }

  //sync bulk data
  @ApiOperation({
    summary: 'Endpoint Sync Article to Elasticsearch',
    description: 'Endpoint Sync Article to Elasticsearch by Slug or Id',
  })
  @ApiOkResponse(swgSyncDataArticleBulkV1OK)
  @CommonHeaders()
  @UseGuards(HeaderGuard)
  @Get('bulk/data')
  async syncDbToEsArticleBulk(@Query() query: QueryListSyncData) {
    return await this.service.syncArticleBulk(query);
  }

  //sync per slug or id
  @ApiOperation({
    summary: 'Endpoint Sync Article to Elasticsearch',
    description: 'Endpoint Sync Article to Elasticsearch by Slug or Id',
  })
  @ApiOkResponse()
  @Post('webhook/dashboard-wordpress')
  async webhookWordpressSyncArticle(@Body() body: ReqBodyWebhookWordpress) {
    return await this.service.webhookWordpressUpsert(body);
  }

  //sync per slug or id
  @ApiOperation({
    summary: 'Endpoint Sync Article to Elasticsearch',
    description: 'Endpoint Sync Article to Elasticsearch by Slug or Id',
  })
  @ApiOkResponse()
  @Post('webhook/dashboard-wordpress/delete')
  async webhookWordpressDeleteArticle(@Body() body: ReqBodyWebhookWordpress) {
    return await this.service.webhookWordpressDelete(body);
  }
}
