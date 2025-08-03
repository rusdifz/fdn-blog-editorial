import { Module } from '@nestjs/common';
import { ArticleService } from './v1/article.service';
import { ArticleController } from './v1/article.controller';

@Module({
  providers: [ArticleService],
  controllers: [ArticleController],
})
export class ArticleModule {}
