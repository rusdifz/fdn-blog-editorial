import { Injectable } from '@nestjs/common';
import {
  InjectEntityManager,
  InjectRepository,
  InjectDataSource,
} from '@nestjs/typeorm';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { DataSource, EntityManager, Repository } from 'typeorm';

import { WpTerms } from 'src/modules/taxonomy/entities/terms.entity';
import { WpTermTaxonomy } from 'src/modules/taxonomy/entities/term-taxonomy.entity';
import { WpTermRelationships } from 'src/modules/taxonomy/entities/term-relationships.entity';
// import { SlugGenerator } from '../commons/slug-generator';

@ValidatorConstraint({ async: true })
@Injectable()
export class IsValidateConstraint implements ValidatorConstraintInterface {
  constructor(
    // @InjectEntityManager('') private entityManager: EntityManager,
    @InjectRepository(WpTerms) private wpTerms: Repository<WpTerms>,
    @InjectDataSource() private dataSource: DataSource,
  ) {}

  async validate(value: any, args: ValidationArguments): Promise<boolean> {
    console.log('data', this.dataSource);

    const [field] = args.constraints;
    console.log('field', field);

    const query = this.wpTerms
      .createQueryBuilder()
      .leftJoin(
        WpTermTaxonomy,
        'wp_term_taxonomy',
        'wp_term_taxonomy.term_id = wp_terms.term_id',
      )
      .leftJoin(
        WpTermRelationships,
        'wp_term_relationships',
        'wp_term_relationships.term_taxonomy_id = wp_term_taxonomy.term_taxonomy_id',
      )
      .where('wp_term_taxonomy.taxonomy = :taxonomy', { taxonomy: field })
      .andWhere('wp_terms.slug = :slug', { slug: value });

    const foundSlug = await query.getRawOne();
    console.log('founf', foundSlug);

    return !foundSlug;
  }
}

export function CheckSlug(field: any, validationOptions?: ValidationOptions) {
  return function (object: Record<string, any>, propertyName: string): void {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [field, validationOptions],
      validator: IsValidateConstraint,
    });
  };
}
