import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
// import { WpPosts } from "src/modules/article/entity/article.entity";

@Entity(`wp2_yoast_indexable`)
export class WpYoastIndexable {
  @PrimaryGeneratedColumn()
  id: number
  @Column('integer')
  object_id: number;
  @Column('text')
  open_graph_title: string;
  @Column('text')
  open_graph_description: string;
  @Column('text')
  open_graph_image: string;
  @Column('varchar', { length: 225 })
  open_graph_image_id: string;
  @Column('text')
  open_graph_image_source: string;
  @Column('text')
  open_graph_image_meta: string;
  @Column('text')
  twitter_title: string;
  @Column('text')
  twitter_image: string;
  @Column('text')
  twitter_description: string;
  @Column('text')
  twitter_image_id: string;
  @Column('text')
  twitter_image_source: string;
  @Column('text')
  title: string;
  @Column('text')
  description: string;
  @Column('datetime')
  created_at: string;
  @Column('timestamp')
  updated_at: string;
//   @ManyToOne(() => WpPosts, (post) => post.ID, {
//     createForeignKeyConstraints: false,
//   })
//   @JoinColumn({
//     name: 'object_id',
//     referencedColumnName: 'ID',
//   })
//   public posts: WpPosts;
}
