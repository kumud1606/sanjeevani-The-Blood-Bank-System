import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('inventory')
export class Inventory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  bloodType: string;

  @Column({ default: 0 })
  units: number;

  @Column({ default: 0 })
  maxCapacity: number;

  @UpdateDateColumn()
  updatedAt: Date;
}
