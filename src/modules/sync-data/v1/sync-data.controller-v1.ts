import { Controller, Delete, Get, Param, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { HeaderGuard } from 'src/middleware/guard/header.guard';

import { SlugOrId } from 'src/common/custom-type/detail.type';
import { CommonHeaders } from 'src/common/decorators/header.decorator';

import { SyncDataServiceV1 } from './sync-data.service-v1';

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
    return await this.service.syncScheduledArticle();
  }

  @ApiOperation({
    summary: 'Endpoint cronjob Popular Article to Elasticsearch',
    description: 'Endpoint cronjob Popular Article to Elasticsearch',
  })
  @Get('cron/popular')
  async cronPopularGA() {
    return await this.service.syncPopularArticle();
  }

  //sync bulk data
  @ApiOperation({
    summary: 'Endpoint Sync Article to Elasticsearch',
    description: 'Endpoint Sync Article to Elasticsearch by Slug or Id',
  })
  // @ApiOkResponse(swgSyncDataArticleV1OK)
  @CommonHeaders()
  @UseGuards(HeaderGuard)
  @Get('bulk')
  async syncDbToEsArticleBulk() {
    // return await this.service.syncArticleBySlugOrId(slugorid);
  }

  //sync per slug or id
  @ApiOperation({
    summary: 'Endpoint Sync Article to Elasticsearch',
    description: 'Endpoint Sync Article to Elasticsearch by Slug or Id',
  })
  // @ApiOkResponse(swgSyncDataArticleV1OK)
  @CommonHeaders()
  @UseGuards(HeaderGuard)
  @Get(':slug_or_id')
  async syncDbToEsArticle(@Param(':slug_or_id') slugorid: SlugOrId) {
    return await this.service.syncArticleBySlugOrId(slugorid);
  }

  //sync per slug or id
  @ApiOperation({
    summary: 'Endpoint Sync Article to Elasticsearch',
    description: 'Endpoint Sync Article to Elasticsearch by Slug or Id',
  })
  // @ApiOkResponse(swgSyncDataArticleV1OK)
  // @CommonHeaders()
  // @UseGuards(HeaderGuard)
  @Get('webhook/dashboard-wordpress')
  async webhookWordpressSyncArticle() {
    // return await this.service.syncArticleBySlugOrId(slugorid);
  }

  //sync per slug or id
  @ApiOperation({
    summary: 'Endpoint Sync Article to Elasticsearch',
    description: 'Endpoint Sync Article to Elasticsearch by Slug or Id',
  })
  // @ApiOkResponse(swgSyncDataArticleV1OK)
  // @CommonHeaders()
  // @UseGuards(HeaderGuard)
  @Delete('webhook/dashboard-wordpress')
  async webhookWordpressDeleteArticle() {
    // return await this.service.syncArticleBySlugOrId(slugorid);
  }
}

// var SyncArticle = require(path_controller + "sync");
// // app.get('/blog/article/sync/:id', logging, Article.syncToElasticNew);
// app.get("/blog/article/sync/:id", logging, SyncArticle.syncToElasticNew);
// app.get("/blog/article/sync-es/bulk", logging, SyncArticle.syncESBulk);
// app.post("/blog/wp_trigger/sync_article", logging, Article.syncWpTrigger);
// app.post(
//   "/blog/wp_trigger/sync_article_deleted",
//   logging,
//   Article.syncWpTriggerDeleted
// );
