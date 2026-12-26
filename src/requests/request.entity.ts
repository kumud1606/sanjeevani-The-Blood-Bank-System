import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export type RequestStatus = 'pending' | 'fulfilled' | 'cancelled';
export type RequestUrgency = 'normal' | 'urgent' | 'critical';

@Entity('blood_requests')
export class BloodRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  patient: string;

  @Column()
  hospital: string;

  @Column()
  blood: string;

  @Column()
  units: number;

  @Column({ type: 'varchar', default: 'normal' })
  urgency: RequestUrgency;

  @Column({ type: 'varchar', default: 'pending' })
  status: RequestStatus;

  @Column({ nullable: true })
  date: string;

  @Column({ nullable: true })
  doctor: string;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
