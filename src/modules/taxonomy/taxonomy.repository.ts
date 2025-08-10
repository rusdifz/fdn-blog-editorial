import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { TaxonomyJoinTable, WpTerms } from './entities/terms.entity';
import { WpTermTaxonomy } from './entities/term-taxonomy.entity';
import { WpTermRelationships } from './entities/term-relationships.entity';

@Injectable()
export class TaxonomyRepository {
  constructor(
    @InjectRepository(WpTerms) private readonly terms: Repository<WpTerms>,
    @InjectRepository(WpTermTaxonomy)
    private readonly termTaxonomy: Repository<WpTermTaxonomy>,
  ) {}

  async findTaxonomyListByPostID(
    post_id: number,
    taxonomy: string,
  ): Promise<{ data: TaxonomyJoinTable[]; count: number }> {
    const query = this.terms
      .createQueryBuilder('wp2_terms')
      .select(
        'wp2_terms.term_id, wp2_terms.name, wp2_terms.slug, wp2_term_taxonomy.parent',
      )
      .leftJoin(
        WpTermTaxonomy,
        'wp2_term_taxonomy',
        'wp2_term_taxonomy.term_id = wp2_terms.term_id',
      )
      .leftJoin(
        WpTermRelationships,
        'wp2_term_relationships',
        'wp2_term_relationships.term_taxonomy_id = wp2_term_taxonomy.term_taxonomy_id',
      )
      .where('wp2_term_taxonomy.taxonomy = :taxonomy', { taxonomy: taxonomy })
      .andWhere('wp2_term_relationships.object_id = :id', {
        id: Number(post_id),
      })
      .groupBy('wp2_terms.term_id')
      .orderBy('wp2_term_relationships.term_order', 'DESC')
      .addOrderBy('wp2_term_taxonomy.parent', 'ASC');

    const [data, count] = await Promise.all([
      query.getRawMany(),
      query.getCount(),
    ]);

    return { data, count };
  }

  async findTaxonomyOne(taxonomy_id: number): Promise<TaxonomyJoinTable> {
    const query = this.terms
      .createQueryBuilder('wp2_terms')
      .select(
        'wp2_terms.term_id, wp2_terms.name, wp2_terms.slug, wp2_term_taxonomy.parent',
      )
      .leftJoin(
        WpTermTaxonomy,
        'wp2_term_taxonomy',
        'wp2_term_taxonomy.term_id = wp2_terms.term_id',
      )
      .leftJoin(
        WpTermRelationships,
        'wp2_term_relationships',
        'wp2_term_relationships.term_taxonomy_id = wp2_term_taxonomy.term_taxonomy_id',
      )
      .where('wp2_terms.term_id = :term_id', { term_id: taxonomy_id })
      .groupBy('wp2_terms.term_id');

    return await query.getRawOne();
  }

  async findBreadcrumb(
    post_id: number,
    slugs: string[],
  ): Promise<TaxonomyJoinTable[]> {
    const query = this.terms
      .createQueryBuilder('wp2_terms')
      .select(
        'wp2_terms.term_id, wp2_terms.name, wp2_terms.slug, wp2_term_taxonomy.parent',
      )
      .leftJoin(
        WpTermTaxonomy,
        'wp2_term_taxonomy',
        'wp2_term_taxonomy.term_id = wp2_terms.term_id',
      )
      .leftJoin(
        WpTermRelationships,
        'wp2_term_relationships',
        'wp2_term_relationships.term_taxonomy_id = wp2_term_taxonomy.term_taxonomy_id',
      )
      .where('wp2_term_taxonomy.taxonomy = :taxonomy', { taxonomy: 'category' })
      .andWhere('wp2_term_relationships.object_id = :id', { id: post_id })
      .andWhere(`wp2_terms.slug in (${slugs.join(',')})`)
      .orderBy('wp2_term_taxonomy.parent', 'ASC');

    return await query.getRawMany();
  }

  async findOptions(
    search: string,
    type: string,
    limit: number,
  ): Promise<TaxonomyJoinTable[]> {
    const query = this.termTaxonomy
      .createQueryBuilder('wp2_term_taxonomy')
      .select(
        'wp2_term_taxonomy.term_taxonomy_id, wp2_term_taxonomy.term_id, wp2_terms.slug, wp2_terms.name',
      )
      .leftJoin(
        WpTerms,
        'wp2_terms',
        'wp2_terms.term_id = wp2_term_taxonomy.term_id',
      )
      .where('wp2_term_taxonomy.taxonomy = :taxonomy', { taxonomy: type });

    if (search && search.length > 0) {
      query.andWhere('wp2_terms.name LIKE :search', { search: `${search}%` });
    }

    query.groupBy('wp2_terms.slug').limit(limit);

    return await query.getRawMany();
  }
}
