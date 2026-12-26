import { Injectable, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BloodRequest } from './request.entity';
import { Inventory } from '../inventory/inventory.entity';

@Injectable()
export class RequestsService implements OnModuleInit {
  constructor(
    @InjectRepository(BloodRequest) private repo: Repository<BloodRequest>,
    @InjectRepository(Inventory) private invRepo: Repository<Inventory>,
  ) {}

  async onModuleInit() { await this.seedRequests(); }


  async findAll(status?: string): Promise<BloodRequest[]> {
    const where: any = {};
    if (status) where.status = status;
    return this.repo.find({ where, order: { createdAt: 'DESC' } });
  }

  async findOne(id: number): Promise<BloodRequest> {
    const req = await this.repo.findOne({ where: { id } });
    if (!req) throw new NotFoundException(`Request #${id} not found`);
    return req;
  }

  async create(data: Partial<BloodRequest>): Promise<BloodRequest> {
    if (!data.date) data.date = new Date().toISOString().split('T')[0];
    const req = this.repo.create(data);
    return this.repo.save(req);
  }

  async updateStatus(id: number, status: string, notes?: string): Promise<BloodRequest> {
    const req = await this.findOne(id);

    // If fulfilling, deduct from inventory
    if (status === 'fulfilled' && req.status !== 'fulfilled') {
      const inv = await this.invRepo.findOne({ where: { bloodType: req.blood } });
      if (!inv) throw new BadRequestException(`No inventory record for blood type ${req.blood}`);
      if (inv.units < req.units) {
        throw new BadRequestException(
          `Insufficient stock: only ${inv.units} units of ${req.blood} available`
        );
      }
      inv.units -= req.units;
      await this.invRepo.save(inv);
    }

    // If re-opening a fulfilled request, add stock back
    if (req.status === 'fulfilled' && status !== 'fulfilled') {
      const inv = await this.invRepo.findOne({ where: { bloodType: req.blood } });
      if (inv) { inv.units += req.units; await this.invRepo.save(inv); }
    }

    req.status = status as any;
    if (notes !== undefined) req.notes = notes;
    return this.repo.save(req);
  }

  async update(id: number, data: Partial<BloodRequest>): Promise<BloodRequest> {
    const req = await this.findOne(id);
    Object.assign(req, data);
    return this.repo.save(req);
  }

  async remove(id: number): Promise<{ message: string }> {
    const req = await this.findOne(id);
    await this.repo.remove(req);
    return { message: `Request #${id} deleted` };
  }

  async getStats() {
    const total = await this.repo.count();
    const pending = await this.repo.count({ where: { status: 'pending' } });
    const fulfilled = await this.repo.count({ where: { status: 'fulfilled' } });
    const critical = await this.repo.count({ where: { urgency: 'critical', status: 'pending' } });
    return { total, pending, fulfilled, critical };
  }

  async seedRequests(): Promise<void> {
    const count = await this.repo.count();
    if (count > 0) return;
    const seeds = [
      { patient:'Ramesh Pant',  hospital:'Doon Hospital',    blood:'O+',  units:2, urgency:'normal',   status:'fulfilled', date:'2026-01-02', doctor:'Dr. Singh',  notes:'Post-surgery' },
      { patient:'Sunita Verma', hospital:'Max Hospital',     blood:'A+',  units:1, urgency:'normal',   status:'fulfilled', date:'2026-01-08', doctor:'Dr. Kapoor', notes:'' },
      { patient:'Arjun Mehta',  hospital:'AIIMS Rishikesh',  blood:'B+',  units:3, urgency:'critical', status:'pending',   date:'2026-01-12', doctor:'Dr. Rawat',  notes:'Accident victim' },
      { patient:'Kavya Singh',  hospital:'Synergy Hospital', blood:'AB-', units:1, urgency:'normal',   status:'pending',   date:'2026-01-13', doctor:'Dr. Goel',   notes:'Thalassemia' },
      { patient:'Mohan Das',    hospital:'Doon Hospital',    blood:'O-',  units:2, urgency:'critical', status:'pending',   date:'2026-01-13', doctor:'Dr. Patel',  notes:'Emergency trauma' },
    ];
    for (const s of seeds) await this.create(s as any);
  }
}
