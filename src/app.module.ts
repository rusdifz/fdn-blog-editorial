import { Module } from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';
import { configIndex } from './config';
import { DbModule } from './config/db/db.module';

import { SyncDataModule } from './modules/sync-data/sync-data.module';
import { TaxonomyModule } from './modules/taxonomy/taxonomy.module';

@Module({
  imports: [
    ConfigModule.forRoot(configIndex), 
    DbModule,
    SyncDataModule,
    TaxonomyModule
  ]
  
})

export class AppModule {}
