import { WpUsers } from 'src/modules/user/entities/user.entitty';
import { WpYoastIndexable } from '../../../common/entities/yoast.entity';
import { PostStatus } from '../../../common/enums/posts.enum';
import { WpTermRelationships } from 'src/modules/taxonomy/entities/term-relationships.entity';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  JoinColumn,
  ManyToOne,
  OneToOne,
} from 'typeorm';

@Entity({ name: 'wp2_posts' })
export class WpPosts {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: number;

  @Column({ type: 'bigint' })
  post_author: number;

  @CreateDateColumn({ type: 'datetime' })
  post_date: string;

  @Column({ type: 'datetime' })
  post_date_gmt: string;

  @Column({ type: 'longtext' })
  post_content: string;

  @Column({ type: 'text' })
  post_title: string;

  @Column({ type: 'text' })
  post_excerpt: string;

  @Column({ type: 'varchar', length: 20 })
  post_status: PostStatus;

  @Column({ type: 'varchar', length: 20 })
  comment_status: string;

  @Column({ type: 'varchar', length: 20 })
  ping_status: string;

  @Column({ type: 'varchar', length: 255 })
  post_password: string;

  @Column({ type: 'varchar', length: 200 })
  post_name: string;

  @Column({ type: 'text' })
  to_ping: string;

  @Column({ type: 'text' })
  pinged: string;

  @UpdateDateColumn({ type: 'datetime' })
  post_modified: string;

  @Column({ type: 'datetime' })
  post_modified_gmt: string;

  @Column({ type: 'longtext' })
  post_content_filtered: string;

  @Column({ type: 'bigint' })
  post_parent: number;

  @Column({ type: 'varchar', length: 255 })
  guid: string;

  @Column({ type: 'int' })
  menu_order: number;

  @Column({ type: 'varchar', length: 20 })
  post_type: string;

  @Column({ type: 'varchar', length: 100 })
  post_mime_type: string;

  @Column({ type: 'bigint' })
  comment_count: number;

  @Column({ type: 'boolean', default: false })
  post_sync_elasticsearch?: boolean;
  //   @OneToMany(() => WpPostMeta, (post) => post.post_id, {})
  //   @JoinColumn({
  //     name: 'ID',
  //     referencedColumnName: 'post_id',
  //   })
  //   post_meta: WpPostMeta;

  @OneToMany(
    () => WpTermRelationships,
    (termRelationship) => termRelationship.wp_post,
  )
  @JoinColumn({
    name: 'ID',
    referencedColumnName: 'object_id',
  })
  term_relationships?: WpTermRelationships;

  @OneToOne(() => WpUsers)
  @JoinColumn({
    name: 'post_author',
    referencedColumnName: 'ID',
  })
  author?: WpUsers;

  @OneToOne(() => WpYoastIndexable)
  @JoinColumn({
    name: 'ID',
    referencedColumnName: 'object_id',
  })
  yoast?: WpYoastIndexable;
}

@Entity({ name: 'wp2_postmeta' })
export class WpPostMeta {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  meta_id: number;

  @Column({ type: 'bigint' })
  post_id: number;

  @Column({ type: 'varchar', length: 255 })
  meta_key: string;

  @Column({ type: 'longtext' })
  meta_value: string;

  //   @ManyToOne(() => WpPosts, (post) => post.ID, {
  //     createForeignKeyConstraints: false,
  //   })
  //   @JoinColumn({
  //     name: 'post_id',
  //     referencedColumnName: 'ID',
  //   })
  //   posts: WpPosts;
}
