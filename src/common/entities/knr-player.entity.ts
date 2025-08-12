import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity({ name: 'wp2_knr_player' })
export class WpKnrPlayer {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'tinytext' })
  name: string;

  @Column({ type: 'mediumtext' })
  data: string;

  @CreateDateColumn({ type: 'datetime' })
  time: string;

  @Column({ type: 'tinytext' })
  authorid: string;
}
