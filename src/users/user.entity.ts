import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export type UserRole = 'Admin' | 'Staff' | 'Doctor';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;   // bcrypt hash

  @Column()
  name: string;

  @Column({ type: 'varchar', default: 'Staff' })
  role: UserRole;

  @Column({ nullable: true })
  dept: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
