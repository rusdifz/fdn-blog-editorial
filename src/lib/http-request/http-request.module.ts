import { Module } from '@nestjs/common';
import { HttpRequestRepository } from './http-request.repository';
import { AuthGuardHttpService } from './auth-guard/http-request.service';
import { ArticleHttpService } from './article/http-request.service';
import { UserHttpService } from './user/http-request.service';

@Module({
  providers: [
    HttpRequestRepository,
    AuthGuardHttpService,
    ArticleHttpService,
    UserHttpService,
  ],
  exports: [AuthGuardHttpService, ArticleHttpService, UserHttpService],
})
export class HttpRequestModule {}
