import { WpPosts } from "src/modules/article/entities/posts.entity";
import { 
    Entity, 
    Column, 
    PrimaryGeneratedColumn,
    OneToMany,
    ManyToOne,
    JoinColumn 
} from "typeorm";
import { WpTermTaxonomy } from "./term-taxonomy.entity";

@Entity({ name: 'wp2_term_relationships' })
export class WpTermRelationships {

    @PrimaryGeneratedColumn({type: 'bigint'})
    object_id: number
    
    @Column({type: 'bigint'})
    term_taxonomy_id: number
    
    @Column({type: 'int'})
    term_order: number

    @ManyToOne(() => WpTermTaxonomy, (termTaxonomy) => termTaxonomy.term_relationships)
    @JoinColumn({
        name: 'term_taxonomy_id',
        referencedColumnName: 'term_taxonomy_id'
    })
    term_taxonomy?: WpTermTaxonomy

    @ManyToOne(() => WpPosts, (post) => post.term_relationships)
    @JoinColumn({
        name: 'object_id',
        referencedColumnName: 'ID'
    })
    wp_post?: WpPosts

}