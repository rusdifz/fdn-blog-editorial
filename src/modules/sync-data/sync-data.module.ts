import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ElasticSearchModule } from 'src/lib/elasticsearch/elasticsearch.module';
import { GoogleAnalyticModule } from 'src/lib/google-analytic/google-analytic.module';
import { TaxonomyModule } from '../taxonomy/taxonomy.module';

import { WpPosts, WpPostMeta } from '../article/entities/posts.entity';
import { WpUsers } from 'src/modules/user/entities/user.entitty';
import { WpYoastIndexable } from 'src/common/entities/yoast.entity';

import { SyncDataRepository } from './sync-data.repository';
import { SyncDataServiceV1 } from './v1/sync-data.service-v1';
import { SyncDataControllerV1 } from './v1/sync-data.controller-v1';

@Module({
  imports: [
    TypeOrmModule.forFeature([WpPosts, WpPostMeta, WpUsers, WpYoastIndexable]),
    ElasticSearchModule,
    GoogleAnalyticModule,
    TaxonomyModule,
  ],
  providers: [SyncDataRepository, SyncDataServiceV1],
  controllers: [SyncDataControllerV1],
})
export class SyncDataModule {}
