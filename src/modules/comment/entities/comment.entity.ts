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

@Entity({ name: 'wp2_comments' })
export class WpComments {
  @PrimaryGeneratedColumn({
    name: 'comment_ID',
    type: 'bigint',
    unsigned: true,
  })
  commentId: string;

  @Column({ name: 'comment_post_ID', type: 'bigint', unsigned: true })
  commentPostId: string;

  @Column({ name: 'comment_author', type: 'text' })
  commentAuthor: string;

  @Column({ name: 'comment_author_email', type: 'varchar', length: 100 })
  commentAuthorEmail: string;

  @Column({ name: 'comment_author_url', type: 'varchar', length: 200 })
  commentAuthorUrl: string;

  @Column({ name: 'comment_author_IP', type: 'varchar', length: 100 })
  commentAuthorIp: string;

  @Column({ name: 'comment_date', type: 'datetime' })
  commentDate: Date;

  @Column({ name: 'comment_date_gmt', type: 'datetime' })
  commentDateGmt: Date;

  @Column({ name: 'comment_content', type: 'mediumtext' })
  commentContent: string;

  @Column({ name: 'comment_karma', type: 'int' })
  commentKarma: number;

  @Column({ name: 'comment_approved', type: 'varchar', length: 20 })
  commentApproved: string;

  @Column({ name: 'comment_agent', type: 'varchar', length: 255 })
  commentAgent: string;

  @Column({ name: 'comment_type', type: 'varchar', length: 20 })
  commentType: string;

  @Column({ name: 'comment_parent', type: 'bigint', unsigned: true })
  commentParent: string;

  @Column({ name: 'user_id', type: 'bigint', unsigned: true })
  userId: string;

  @Column({ name: 'comment_pid_ID', type: 'varchar', length: 10 })
  commentPidId: string;

  @Column({
    name: 'comment_subscribe',
    type: 'enum',
    enum: ['Y', 'N'],
  })
  commentSubscribe: 'Y' | 'N';

  @ManyToOne(() => WpUsers)
  @JoinColumn({ name: 'user_id', referencedColumnName: 'id' })
  user?: WpUsers;
}
