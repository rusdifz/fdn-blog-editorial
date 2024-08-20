import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TaxonomyRepository } from './taxonomy.repository';
import { TaxonomyService } from './taxonomy.service';
import { TaxonomyController } from './taxonomy.controller';

import { WpTerms } from '../taxonomy/entities/terms.entity';
import { WpTermTaxonomy } from '../taxonomy/entities/term-taxonomy.entity';
import { WpTermRelationships } from '../taxonomy/entities/term-relationships.entity';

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
