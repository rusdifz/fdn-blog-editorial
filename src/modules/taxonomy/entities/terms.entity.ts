import { 
    Entity, 
    Column, 
    PrimaryGeneratedColumn,
    OneToMany,
    ManyToOne,
    JoinColumn 
} from "typeorm";

import { WpTermTaxonomy } from "./term-taxonomy.entity";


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

    @OneToMany(() => WpTermTaxonomy, (termTaxonomy) => termTaxonomy.terms)
    @JoinColumn({
        name: 'term_id',
        referencedColumnName: 'term_id'
    })
    term_taxonomy?: WpTermTaxonomy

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