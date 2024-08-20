import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
    FindManyOptions,
    FindOneOptions,
    Repository
} from 'typeorm';

import { WpTerms } from './entities/terms.entity';
import { WpTermTaxonomy } from './entities/term-taxonomy.entity';
import { WpTermRelationships } from './entities/term-relationships.entity';

@Injectable()
export class TaxonomyRepository {
    constructor(
        @InjectRepository(WpTerms) private readonly terms: Repository<WpTerms>
    ){}

    async findTaxonomyListByPostID(post_id: number, taxonomy: string){
        
        const query = this.terms.createQueryBuilder('wp2_terms')
        .select('wp2_terms.term_id, wp2_terms.name, wp2_terms.slug, wp2_term_taxonomy.parent')
        .leftJoin(WpTermTaxonomy, 'wp2_term_taxonomy', 'wp2_term_taxonomy.term_id = wp2_terms.term_id')
        .leftJoin(WpTermRelationships, 'wp2_term_relationships', 'wp2_term_relationships.term_taxonomy_id = wp2_term_taxonomy.term_taxonomy_id')
        .where('wp2_term_taxonomy.taxonomy = :taxonomy', { taxonomy: taxonomy})
        .andWhere('wp2_term_relationships.object_id = :id', { id: Number(post_id) })
        .groupBy('wp2_terms.term_id')
        .orderBy('wp2_term_relationships.term_order', 'DESC')
        .addOrderBy('wp2_term_taxonomy.parent', 'ASC')
        
        const [data, count] = await Promise.all([
            query.getRawMany(),
            query.getCount()
        ])

        return { data, count }

    }

    async findTaxonomyOne(taxonomy_id: number){
        
        const query = this.terms.createQueryBuilder('wp2_terms')
        .select('wp2_terms.term_id, wp2_terms.name, wp2_terms.slug, wp2_term_taxonomy.parent')
        .leftJoin(WpTermTaxonomy, 'wp2_term_taxonomy', 'wp2_term_taxonomy.term_id = wp2_terms.term_id')
        .leftJoin(WpTermRelationships, 'wp2_term_relationships', 'wp2_term_relationships.term_taxonomy_id = wp2_term_taxonomy.term_taxonomy_id')
        .where('wp2_terms.term_id = :term_id', { term_id: taxonomy_id})
        .groupBy('wp2_terms.term_id')
        
        return await query.getRawOne()

    }

    async findTaxonomyOneNew(taxonomy_id: number): Promise<WpTerms>{

        const query: FindOneOptions = {
            select: {
                
            }
        }

        return

    }

    async findBreadcrumb(post_id: number, slugs: any){
       
        const query = this.terms.createQueryBuilder('wp2_terms')
        .select('wp2_terms.term_id, wp2_terms.name, wp2_terms.slug, wp2_term_taxonomy.parent')
        .leftJoin(WpTermTaxonomy, 'wp2_term_taxonomy', 'wp2_term_taxonomy.term_id = wp2_terms.term_id')
        .leftJoin(WpTermRelationships, 'wp2_term_relationships', 'wp2_term_relationships.term_taxonomy_id = wp2_term_taxonomy.term_taxonomy_id')
        .where('wp2_term_taxonomy.taxonomy = :taxonomy', { taxonomy: 'category'})
        .andWhere('wp2_term_relationships.object_id = :id', { id: post_id })
        .andWhere(`wp2_terms.slug in (${slugs.join(',')})`)
        .orderBy('wp2_term_taxonomy.parent', 'ASC')
        
        return await query.getRawMany()

    }

    async findPostArticleIDByCategorySlug(slug: string){

        // const query = this.terms.createQueryBuilder('wp2_terms')
        // .select('wp2_term_taxonomy.object_id')
        // .leftJoin(WpTermTaxonomy, 'wp2_term_taxonomy', 'wp2_term_taxonomy.term_id = wp2_terms.term_id')
        // .leftJoin(WpTermRelationships, 'wp2_term_relationships', 'wp2_term_relationships.term_taxonomy_id = wp2_term_taxonomy.term_taxonomy_id')
        // .where('wp2_term_taxonomy.taxonomy = :taxonomy', { taxonomy: taxonomy})
        // .andWhere('wp2_term_relationships.object_id = :id', { id: Number(post_id) })
        // .groupBy('wp2_terms.term_id')
        // .orderBy('wp2_term_relationships.term_order', 'DESC')
        // .addOrderBy('wp2_term_taxonomy.parent', 'ASC')
        
        // const [data, count] = await Promise.all([
        //     query.getRawMany(),
        //     query.getCount()
        // ])

        // return { data, count }

    }
   
}

