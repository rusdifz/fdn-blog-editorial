import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: 'wp2_terms' })
export class WpTerms {

    @PrimaryGeneratedColumn({type: 'bigint'})
    term_id: number
    
    @Column({type: 'varchar', length: 200})
    name: string
    
    @Column({type: 'varchar', length: 200})
    slug: string
    
    @Column({type: 'bigint'})
    term_group: number

}

@Entity({ name: 'wp2_term_taxonomy' })
export class WpTermTaxonomy {

    @PrimaryGeneratedColumn({type: 'bigint'})
    term_taxonomy_id: number
    
    @Column({type: 'bigint'})
    term_id: number
    
    @Column({type: 'varchar', length: 32})
    taxonomy: string 
    
    @Column({type: 'longtext'})
    description: string 
    
    @Column({type: 'bigint'})
    parent: number
    
    @Column({type: 'bigint'})
    count: number

}

@Entity({ name: 'wp2_term_relationships' })
export class WpTermRelationships {

    @PrimaryGeneratedColumn({type: 'bigint'})
    object_id: number
    
    @Column({type: 'bigint'})
    term_taxonomy_id: number
    
    @Column({type: 'int'})
    term_order: number

}

export abstract class TaxonomyJoinTable {
    
    term_id?: number
    
    name?: string
    
    slug?: string
    
    term_group?: number

    object_id?: number
    
    term_taxonomy_id?: number
    
    term_order?: number
    
    taxonomy?: string 
    
    description?: string 
    
    parent?: number 
    
    count?: number
}