import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ElasticsearchModule } from "@nestjs/elasticsearch";

import { ArticleElasticSearchRepository } from './article/article.elasticsearch.repository';
import { ArticleElasticSearchService } from './article/article.elasticsearch.service';

@Module({
    imports: [
        ElasticsearchModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (config: ConfigService) => (config.get('es_config')),
            inject: [ConfigService]
        })
    ],
    providers: [
        ArticleElasticSearchRepository,
        ArticleElasticSearchService
    ],
    exports: [
        ArticleElasticSearchRepository,
        ArticleElasticSearchService
    ]
})
export class ElasticSearchModule {}