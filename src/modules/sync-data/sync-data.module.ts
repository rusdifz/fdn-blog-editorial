import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
// import { ScheduleModule } from '@nestjs/schedule';
import { TelegrafModule } from 'nestjs-telegraf';

import { 
  WpPosts, 
  WpPostMeta, 
  PostJoinTable 
} from '../article/entities/posts.entity';

import { WpUsers } from '../../common/entities/author.entity';

import { WpYoastIndexable } from '../../common/entities/yoast.entity';

import { SyncDataRepository } from './sync-data.repository';
import { SyncDataService } from './sync-data.service';
import { SyncDataController } from './sync-data.controller';

import { GoogleAnalyticModule } from '../../lib/google-analytic/google-analytic.module';
import { ElasticSearchModule } from '../../lib/elasticsearch/elasticsearch.module';
import { TaxonomyModule } from '../taxonomy/taxonomy.module';
import { configIndex } from 'src/config';

@Module({
  imports: [
    // ScheduleModule.forRoot(),
    TelegrafModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => config.get('telegram_config')
    }),
    TypeOrmModule.forFeature([ 
      WpPosts,
      WpPostMeta,
      WpUsers,
      WpYoastIndexable,
      PostJoinTable
    ]),
    GoogleAnalyticModule,
    ElasticSearchModule,
    TaxonomyModule
  ],
  providers: [
    SyncDataRepository,
    SyncDataService
  ],
  controllers: [SyncDataController]
})
export class SyncDataModule {}