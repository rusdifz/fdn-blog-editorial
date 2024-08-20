import { 
    Entity, 
    Column, 
    PrimaryGeneratedColumn,
    OneToMany,
    ManyToOne,
    JoinColumn 
} from "typeorm";
import { WpTerms } from "./terms.entity";
import { WpTermRelationships } from "./term-relationships.entity";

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

    @ManyToOne(() => WpTerms, (terms) => terms.term_taxonomy)
    @JoinColumn({
        name: 'term_id',
        referencedColumnName: 'term_id'
    })
    terms?: WpTerms

    @OneToMany(() => WpTermRelationships, (termRelationship) => termRelationship.term_taxonomy)
    @JoinColumn({
        name: 'term_taxonomy_id',
        referencedColumnName: 'term_taxonomy_id'
    })
    term_relationships?: WpTermRelationships
}