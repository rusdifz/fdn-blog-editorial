import { Module } from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';
import { configIndex } from './config';
import { DbModule } from './config/db/db.module';

import { SyncDataModule } from './modules/sync-data/sync-data.module';
import { TaxonomyModule } from './modules/taxonomy/taxonomy.module';
import { ArticleModule } from './modules/article/article.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot(configIndex),
    DbModule,
    ArticleModule,
    SyncDataModule,
    TaxonomyModule,
    UserModule,
  ],
})
export class AppModule {}
