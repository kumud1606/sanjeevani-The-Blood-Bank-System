import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Activity } from './activity.entity';

@Injectable()
export class ActivityService implements OnModuleInit {
  constructor(@InjectRepository(Activity) private repo: Repository<Activity>) {}

  async onModuleInit() { await this.seedActivity(); }

  async findAll(limit = 20): Promise<Activity[]> {
    return this.repo.find({ order: { createdAt: 'DESC' }, take: limit });
  }

  async log(data: Partial<Activity>): Promise<Activity> {
    const activity = this.repo.create(data);
    return this.repo.save(activity);
  }

  async seedActivity(): Promise<void> {
    const count = await this.repo.count();
    if (count > 0) return;
    const seeds = [
      { type:'r', icon:'🩸', text:'2 units O+ dispatched to Doon Hospital',         sub:'Patient: Ramesh Pant' },
      { type:'g', icon:'👤', text:'New donor Anita Joshi registered',                sub:'Blood type A-' },
      { type:'b', icon:'⛺', text:'Spring Donation Drive registration opened',        sub:'67/100 donors registered' },
      { type:'o', icon:'📦', text:'B+ inventory restocked',                           sub:'+15 units added' },
    ];
    for (const s of seeds) await this.log(s);
  }
}
