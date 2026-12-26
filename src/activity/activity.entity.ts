import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('activity')
export class Activity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  type: string;   // 'r' | 'g' | 'b' | 'o'

  @Column()
  icon: string;

  @Column()
  text: string;

  @Column({ nullable: true })
  sub: string;

  @CreateDateColumn()
  createdAt: Date;
}
