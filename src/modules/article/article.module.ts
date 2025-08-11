import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HttpRequestModule } from 'src/lib/http-request/http-request.module';
import { TaxonomyModule } from '../taxonomy/taxonomy.module';
import { ElasticSearchModule } from 'src/lib/elasticsearch/elasticsearch.module';
import { SyncDataModule } from '../sync-data/sync-data.module';

import { ArticleRepository } from './article.repository';
import { ArticleServiceV1 } from './v1/article.service-v1';
import { ArticleControllerV1 } from './v1/article.controller-v1';
import { ArticleMappingV1 } from './v1/mappings/view.mapping';
import { WpKnrPlayer } from 'src/common/entities/knr-player.entity';
import { WpPostMeta, WpPosts } from './entities/posts.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([WpPosts, WpPostMeta, WpKnrPlayer]),
    HttpRequestModule,
    TaxonomyModule,
    ElasticSearchModule,
    SyncDataModule,
  ],
  providers: [ArticleMappingV1, ArticleRepository, ArticleServiceV1],
  controllers: [ArticleControllerV1],
})
export class ArticleModule {}
