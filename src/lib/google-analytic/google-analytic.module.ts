import { Module } from '@nestjs/common';

import { GoogleAnalyticService } from './google-analytic.service';

@Module({
  providers: [GoogleAnalyticService],
  exports: [GoogleAnalyticService],
})
export class GoogleAnalyticModule {}
