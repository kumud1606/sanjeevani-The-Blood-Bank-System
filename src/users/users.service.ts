import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  async findAll(): Promise<Omit<User, 'password'>[]> {
    const users = await this.repo.find();
    return users.map(({ password, ...u }) => u as any);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repo.findOne({ where: { email } });
  }

  async findById(id: number): Promise<User | null> {
    return this.repo.findOne({ where: { id } });
  }

  async create(data: Partial<User>): Promise<Omit<User, 'password'>> {
    const exists = await this.findByEmail(data.email);
    if (exists) throw new ConflictException('Email already registered');
    const hash = await bcrypt.hash(data.password, 10);
    const user = this.repo.create({ ...data, password: hash });
    const saved = await this.repo.save(user);
    const { password, ...rest } = saved;
    return rest as any;
  }

  async update(id: number, data: Partial<User>): Promise<Omit<User, 'password'>> {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (data.password) data.password = await bcrypt.hash(data.password, 10);
    Object.assign(user, data);
    const saved = await this.repo.save(user);
    const { password, ...rest } = saved;
    return rest as any;
  }

  async seedDefaultUsers(): Promise<void> {
    const defaults = [
      { email: 'admin@sanjeevani.in',  password: 'admin123',  role: 'Admin',  name: 'Admin User',           dept: 'Department Head' },
      { email: 'staff@sanjeevani.in',  password: 'staff123',  role: 'Staff',  name: 'Staff User',           dept: 'Blood Bank Staff' },
      { email: 'doctor@sanjeevani.in', password: 'doctor123', role: 'Doctor', name: 'Dr. Riya Sharma',      dept: 'AIIMS Rishikesh' },
    ];
    for (const d of defaults) {
      const exists = await this.findByEmail(d.email);
      if (!exists) await this.create(d as any);
    }
  }
}
