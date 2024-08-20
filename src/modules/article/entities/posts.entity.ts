import { WpUsers } from "../../../common/entities/author.entity";
import { WpYoastIndexable } from "../../../common/entities/yoast.entity";
import { PostStatus } from "../../../common/enums/posts.enum";
import { WpTermRelationships } from "src/modules/taxonomy/entities/term-relationships.entity";
import { 
    Entity, 
    Column, 
    PrimaryGeneratedColumn, 
    CreateDateColumn, 
    UpdateDateColumn,
    OneToMany,
    JoinColumn,
    ManyToOne,
    OneToOne
} from "typeorm";

@Entity({ name: 'wp2_posts' })
export class WpPosts {
    
    @PrimaryGeneratedColumn({type: 'bigint'})
    ID: number
    
    @Column({type: 'bigint' })
    post_author: number
    
    @CreateDateColumn({type: 'datetime'})
    post_date: string
    
    @Column({type: 'datetime'})
    post_date_gmt: string
    
    @Column({type: 'longtext'})
    post_content: string
    
    @Column({type: 'text'})
    post_title: string
    
    @Column({type: 'text'})
    post_excerpt: string
    
    @Column({type: 'varchar', length: 20})
    post_status: PostStatus
    
    @Column({type: 'varchar', length: 20})
    comment_status: string
    
    @Column({type: 'varchar', length: 20})
    ping_status: string
    
    @Column({type: 'varchar', length: 255})
    post_password: string
    
    @Column({type: 'varchar', length: 200})
    post_name: string
    
    @Column({type: 'text'})
    to_ping: string
    
    @Column({type: 'text'})
    pinged: string
    
    @UpdateDateColumn({type: 'datetime'})
    post_modified: string
    
    @Column({type: 'datetime'})
    post_modified_gmt: string
    
    @Column({type: 'longtext'})
    post_content_filtered: string
    
    @Column({type: 'bigint'})
    post_parent: number
    
    @Column({type: 'varchar', length: 255})
    guid: string
    
    @Column({type: 'int'})
    menu_order: number
    
    @Column({type: 'varchar', length: 20})
    post_type: string
    
    @Column({type: 'varchar', length: 100})
    post_mime_type: string
    
    @Column({type: 'bigint'})
    comment_count: number

    // @OneToMany(() => WpPostMeta, (post) => post.post_id, { })
    // @JoinColumn({ 
    //     name: 'ID', 
    //     referencedColumnName: 'post_id'
    // })
    // post_meta: WpPostMeta

    @OneToMany(() => WpTermRelationships, (termRelationship) => termRelationship.wp_post)
    @JoinColumn({ 
        name: 'ID', 
        referencedColumnName: 'object_id'
    })
    term_relationships?: WpTermRelationships

    @OneToOne(() => WpUsers)
    @JoinColumn({
        name: 'post_author',
        referencedColumnName: 'ID'
    })
    author?: WpUsers

}

@Entity({ name: 'wp2_postmeta' })
export class WpPostMeta {

    @PrimaryGeneratedColumn({type: 'bigint'})
    meta_id: number
    

    @Column({type: 'bigint' })
    post_id: number
    
    @Column({type: 'varchar', length: 255})
    meta_key: string
    
    @Column({type: 'longtext'}) 
    meta_value: string 

    // @ManyToOne(() => WpPosts, (post) => post.ID, {
    //     createForeignKeyConstraints: false,
    // })
    // @JoinColumn({
    //     name: 'post_id',
    //     referencedColumnName: 'ID',
    // })
    // public posts: WpPosts

}

//class entity join table wp_posts dan wp_postmeta
export abstract class PostJoinTable {
   
    ID?: number
    
    post_author?: number
    
    post_date?: string
    
    post_date_gmt?: string
    
    post_content?: string
    
    post_title?: string
    
    post_excerpt?: string
    
    post_status?: string
    
    comment_status?: string
    
    ping_status?: string
    
    post_password?: string
    
    post_name?: string
    
    to_ping?: string
    
    pinged?: string
    
    post_modified?: string
    
    post_modified_gmt?: string
    
    post_content_filtered?: string
    
    post_parent?: number
    
    guid?: string
    
    menu_order?: number
    
    post_type?: string
    
    post_mime_type?: string
    
    comment_count?: number

    post_meta?: WpPostMeta

    meta_id?: number
    
    post_id?: number
    
    meta_key?: string
    
    meta_value?: string 

    posts?: WpPosts;

    primary_category_id?: number

    author? : WpUsers

    yoast?: WpYoastIndexable

    rendered_content?: string[]
}