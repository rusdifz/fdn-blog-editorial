import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { WpTerms } from '../taxonomy/entities/terms.entity';
import { WpTermTaxonomy } from '../taxonomy/entities/term-taxonomy.entity';
import { WpTermRelationships } from '../taxonomy/entities/term-relationships.entity';

import { TaxonomyRepository } from './taxonomy.repository';
import { TaxonomyMappingv1 } from './mappings/taxonomy.mapping';
import { TaxonomyServiceV1 } from './v1/taxonomy.service-v1';
import { TaxonomyControllerV1 } from './v1/taxonomy.controller-v1';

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
    TaxonomyMappingv1,
    TaxonomyServiceV1
  ],
  controllers: [TaxonomyControllerV1],
  exports: [ TaxonomyServiceV1 ]
})
export class TaxonomyModule {}
