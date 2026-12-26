import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export type CampStatus = 'upcoming' | 'active' | 'completed' | 'cancelled';

@Entity('camps')
export class Camp {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  venue: string;

  @Column()
  date: string;

  @Column({ nullable: true })
  time: string;

  @Column({ nullable: true })
  organizer: string;

  @Column({ default: 0 })
  capacity: number;

  @Column({ default: 0 })
  registered: number;

  @Column({ default: 0 })
  collected: number;

  @Column({ type: 'varchar', default: 'upcoming' })
  status: CampStatus;

  @Column({ nullable: true })
  contact: string;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
