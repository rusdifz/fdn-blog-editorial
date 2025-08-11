import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  JoinColumn,
  ManyToOne,
} from 'typeorm';

@Entity({ name: 'wp2_users' })
export class WpUsers {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  ID: number;

  @Column({ type: 'varchar', length: 60 })
  user_login: string;

  @Column({ type: 'varchar', length: 255 })
  user_pass: string;

  @Column({ type: 'varchar', length: 50 })
  user_nicename: string;

  @Column({ type: 'varchar', length: 100 })
  user_email: string;

  @Column({ type: 'varchar', length: 100 })
  user_url: string;

  @Column({ type: 'datetime' })
  user_registered: string;

  @Column({ type: 'varchar', length: 255 })
  user_activation_key: string;

  @Column({ type: 'int' })
  user_status: number;

  @Column({ type: 'varchar', length: 250 })
  display_name: string;

  @OneToMany(() => WpUserMeta, (userMeta) => userMeta.user)
  userMeta: WpUserMeta[];

  description: string; //Retrieve user bio data by joining the wp_usermeta table, filtering by meta_key = 'description', and selecting the meta_value column.
}

@Entity({ name: 'wp2_usermeta' })
export class WpUserMeta {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  umeta_id: number;

  @Column({ type: 'bigint' })
  user_id: number;

  @Column({ type: 'varchar', length: 255 })
  meta_key: string;

  @Column({ type: 'longtext' })
  meta_value: string;

  @ManyToOne(() => WpUsers, (user) => user.userMeta)
  @JoinColumn({ name: 'user_id', referencedColumnName: 'ID' })
  user: WpUsers;
}
