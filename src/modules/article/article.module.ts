import { Module } from '@nestjs/common';
import { ArticleServiceV1 } from './v1/article.service-v1';
import { ArticleController } from './v1/article.controller-v1';

@Module({
  providers: [ArticleServiceV1],
  controllers: [ArticleController],
})
export class ArticleModule {}
