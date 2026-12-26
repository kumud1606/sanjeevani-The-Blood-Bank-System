import { Injectable, NotFoundException, BadRequestException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventory } from './inventory.entity';

const BLOOD_TYPES = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const MAX_CAPS = { 'A+':80,'A-':50,'B+':70,'B-':45,'AB+':40,'AB-':30,'O+':90,'O-':60 };
const SEED_UNITS = { 'A+':42,'A-':8,'B+':35,'B-':5,'AB+':18,'AB-':4,'O+':58,'O-':12 };

@Injectable()
export class InventoryService implements OnModuleInit {
  constructor(@InjectRepository(Inventory) private repo: Repository<Inventory>) {}

  async onModuleInit() {
    await this.seedInventory();
  }

  async findAll(): Promise<Inventory[]> {
    return this.repo.find({ order: { bloodType: 'ASC' } });
  }

  async findByBloodType(bloodType: string): Promise<Inventory> {
    const inv = await this.repo.findOne({ where: { bloodType } });
    if (!inv) throw new NotFoundException(`Inventory for ${bloodType} not found`);
    return inv;
  }

  async updateUnits(bloodType: string, units: number): Promise<Inventory> {
    const inv = await this.repo.findOne({ where: { bloodType } });
    if (!inv) throw new NotFoundException(`Blood type ${bloodType} not in inventory`);
    if (units < 0) throw new BadRequestException('Units cannot be negative');
    if (units > inv.maxCapacity) throw new BadRequestException(`Cannot exceed max capacity of ${inv.maxCapacity}`);
    inv.units = units;
    return this.repo.save(inv);
  }

  async addUnits(bloodType: string, amount: number): Promise<Inventory> {
    const inv = await this.repo.findOne({ where: { bloodType } });
    if (!inv) throw new NotFoundException(`Blood type ${bloodType} not found`);
    const newVal = Math.min(inv.units + amount, inv.maxCapacity);
    inv.units = newVal;
    return this.repo.save(inv);
  }

  async deductUnits(bloodType: string, amount: number): Promise<Inventory> {
    const inv = await this.repo.findOne({ where: { bloodType } });
    if (!inv) throw new NotFoundException(`Blood type ${bloodType} not found`);
    if (inv.units < amount) throw new BadRequestException(`Insufficient stock: ${inv.units} units available`);
    inv.units -= amount;
    return this.repo.save(inv);
  }

  async getSummary() {
    const all = await this.findAll();
    const critical = all.filter(i => (i.units / i.maxCapacity) * 100 < 20);
    const totalUnits = all.reduce((s, i) => s + i.units, 0);
    return { all, critical, totalUnits, criticalCount: critical.length };
  }

  async seedInventory(): Promise<void> {
    for (const bt of BLOOD_TYPES) {
      const exists = await this.repo.findOne({ where: { bloodType: bt } });
      if (!exists) {
        await this.repo.save(this.repo.create({
          bloodType: bt,
          units: SEED_UNITS[bt],
          maxCapacity: MAX_CAPS[bt],
        }));
      }
    }
  }
}
