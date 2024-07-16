import { Module } from '@nestjs/common';
import { BaseGoogleAnalyticRepository } from './google-analytic.repository';
import  { ArticleGoogleAnalyticService } from './article/article.ga.service'

@Module({
  providers: [ BaseGoogleAnalyticRepository,ArticleGoogleAnalyticService ],
  exports: [ ArticleGoogleAnalyticService ],
  
})
export class GoogleAnalyticModule {}
