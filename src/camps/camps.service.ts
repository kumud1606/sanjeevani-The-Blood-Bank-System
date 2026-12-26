import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Camp } from './camp.entity';

@Injectable()
export class CampsService implements OnModuleInit {
  constructor(@InjectRepository(Camp) private repo: Repository<Camp>) {}

  async onModuleInit() { await this.seedCamps(); }

  async findAll(status?: string): Promise<Camp[]> {
    const where: any = {};
    if (status) where.status = status;
    return this.repo.find({ where, order: { date: 'DESC' } });
  }

  async findOne(id: number): Promise<Camp> {
    const camp = await this.repo.findOne({ where: { id } });
    if (!camp) throw new NotFoundException(`Camp #${id} not found`);
    return camp;
  }

  async create(data: Partial<Camp>): Promise<Camp> {
    const camp = this.repo.create(data);
    return this.repo.save(camp);
  }

  async update(id: number, data: Partial<Camp>): Promise<Camp> {
    const camp = await this.findOne(id);
    Object.assign(camp, data);
    return this.repo.save(camp);
  }

  async remove(id: number): Promise<{ message: string }> {
    const camp = await this.findOne(id);
    await this.repo.remove(camp);
    return { message: `Camp #${id} deleted` };
  }

  async getStats() {
    const total = await this.repo.count();
    const upcoming = await this.repo.count({ where: { status: 'upcoming' } });
    const active = await this.repo.count({ where: { status: 'active' } });
    const completed = await this.repo.count({ where: { status: 'completed' } });
    const totalCollected = await this.repo
      .createQueryBuilder('c')
      .select('SUM(c.collected)', 'sum')
      .getRawOne();
    return { total, upcoming, active, completed, totalCollected: +(totalCollected?.sum || 0) };
  }

  async seedCamps(): Promise<void> {
    const count = await this.repo.count();
    if (count > 0) return;
    const seeds = [
      { name:'Spring Donation Drive',    venue:'Graphic Era University, Dehradun', date:'2026-02-14', time:'9:00 AM – 4:00 PM',  organizer:'Sanjeevani Team',    capacity:100, registered:67,  collected:0,  status:'upcoming',  contact:'9876500001', notes:'Annual GEU event' },
      { name:'Community Health Camp',    venue:'Town Hall, Haridwar',              date:'2026-01-20', time:'10:00 AM – 2:00 PM', organizer:'Red Cross Society',   capacity:60,  registered:60,  collected:58, status:'completed', contact:'9876500002', notes:'' },
      { name:'Emergency Blood Drive',    venue:'AIIMS Rishikesh Campus',           date:'2026-01-15', time:'8:00 AM – 6:00 PM',  organizer:'AIIMS Volunteers',    capacity:150, registered:110, collected:0,  status:'active',    contact:'9876500003', notes:'Critical shortage response' },
    ];
    for (const s of seeds) await this.create(s as any);
  }
}
