import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TaxonomyRepository } from './taxonomy.repository';
import { TaxonomyService } from './taxonomy.service';
import { TaxonomyController } from './taxonomy.controller';

import { 
  WpTerms,
  WpTermTaxonomy,
  WpTermRelationships
} from './entities/taxonomy.entity'

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WpTerms,
      WpTermTaxonomy,
      WpTermRelationships
    ])
  ],
  providers: [
    TaxonomyRepository,
    TaxonomyService
  ],
  controllers: [TaxonomyController],
  exports: [ TaxonomyService ]
})
export class TaxonomyModule {}
