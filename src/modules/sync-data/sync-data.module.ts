import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';

import { ElasticSearchModule } from 'src/lib/elasticsearch/elasticsearch.module';
import { GoogleAnalyticModule } from 'src/lib/google-analytic/google-analytic.module';
import { TaxonomyModule } from '../taxonomy/taxonomy.module';
import { HttpRequestModule } from 'src/lib/http-request/http-request.module';

import { WpPosts, WpPostMeta } from '../article/entities/posts.entity';
import { WpKnrPlayer } from 'src/common/entities/knr-player.entity';

import { SyncDataRepository } from './sync-data.repository';
import { SyncDataServiceV1 } from './v1/sync-data.service-v1';
import { SyncDataControllerV1 } from './v1/sync-data.controller-v1';
import { SyncDataMappingV1 } from './v1/mappings/sync-data.mapping';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([WpPosts, WpPostMeta, WpKnrPlayer]),
    ElasticSearchModule,
    GoogleAnalyticModule,
    TaxonomyModule,
    HttpRequestModule,
  ],
  providers: [SyncDataRepository, SyncDataServiceV1, SyncDataMappingV1],
  controllers: [SyncDataControllerV1],
  exports: [SyncDataMappingV1],
})
export class SyncDataModule {}
