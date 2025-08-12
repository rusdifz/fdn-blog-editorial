import { Module } from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';
import { configIndex } from './config';
import { DbModule } from './config/db/db.module';

import { ArticleModule } from './modules/article/article.module';
import { CommentModule } from './modules/comment/comment.module';
import { SyncDataModule } from './modules/sync-data/sync-data.module';
import { TaxonomyModule } from './modules/taxonomy/taxonomy.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot(configIndex),
    DbModule,
    ArticleModule,
    CommentModule,
    SyncDataModule,
    TaxonomyModule,
    UserModule,
  ],
})
export class AppModule {}
