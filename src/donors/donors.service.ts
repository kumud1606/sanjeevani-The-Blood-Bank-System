import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Donor } from './donor.entity';

@Injectable()
export class DonorsService implements OnModuleInit {
  constructor(@InjectRepository(Donor) private repo: Repository<Donor>) {}
  async onModuleInit() { await this.seedDonors(); }


  async findAll(search?: string): Promise<Donor[]> {
    if (search) {
      return this.repo.find({
        where: [
          { name: ILike(`%${search}%`) },
          { blood: ILike(`%${search}%`) },
          { city: ILike(`%${search}%`) },
        ],
        order: { createdAt: 'DESC' },
      });
    }
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number): Promise<Donor> {
    const donor = await this.repo.findOne({ where: { id } });
    if (!donor) throw new NotFoundException(`Donor #${id} not found`);
    return donor;
  }

  async create(data: Partial<Donor>): Promise<Donor> {
    const donor = this.repo.create(data);
    return this.repo.save(donor);
  }

  async update(id: number, data: Partial<Donor>): Promise<Donor> {
    const donor = await this.findOne(id);
    Object.assign(donor, data);
    return this.repo.save(donor);
  }

  async remove(id: number): Promise<{ message: string }> {
    const donor = await this.findOne(id);
    await this.repo.remove(donor);
    return { message: `Donor #${id} deleted` };
  }

  async getStats() {
    const total = await this.repo.count();
    const eligible = await this.repo.count({ where: { eligible: true } });
    const byBlood = await this.repo
      .createQueryBuilder('d')
      .select('d.blood', 'blood')
      .addSelect('COUNT(*)', 'count')
      .groupBy('d.blood')
      .getRawMany();
    return { total, eligible, byBlood };
  }

  async seedDonors(): Promise<void> {
    const count = await this.repo.count();
    if (count > 0) return;
    const seeds = [
      { name:'Aarav Sharma',   blood:'O+',  age:28, gender:'Male',   phone:'9876543210', email:'aarav@email.com',  city:'Dehradun',  weight:72, lastDonation:'2024-10-15', donations:5,  eligible:true,  notes:'' },
      { name:'Priya Negi',     blood:'A+',  age:24, gender:'Female', phone:'9812345678', email:'priya@email.com',  city:'Haridwar',  weight:55, lastDonation:'2024-11-20', donations:3,  eligible:true,  notes:'' },
      { name:'Rohit Bisht',    blood:'B+',  age:35, gender:'Male',   phone:'9988776655', email:'rohit@email.com',  city:'Rishikesh', weight:80, lastDonation:'2025-01-05', donations:8,  eligible:false, notes:'Recent surgery' },
      { name:'Meera Rawat',    blood:'AB+', age:30, gender:'Female', phone:'9765432198', email:'meera@email.com',  city:'Dehradun',  weight:60, lastDonation:'2024-09-10', donations:2,  eligible:true,  notes:'' },
      { name:'Vikram Thapa',   blood:'O-',  age:42, gender:'Male',   phone:'9123456789', email:'vikram@email.com', city:'Mussoorie', weight:75, lastDonation:'2024-12-01', donations:12, eligible:true,  notes:'Universal donor hero' },
      { name:'Anita Joshi',    blood:'A-',  age:27, gender:'Female', phone:'9654321087', email:'anita@email.com',  city:'Dehradun',  weight:52, lastDonation:'',           donations:1,  eligible:true,  notes:'First time donor' },
      { name:'Suresh Kuriyal', blood:'B-',  age:38, gender:'Male',   phone:'9871234560', email:'suresh@email.com', city:'Kotdwar',   weight:68, lastDonation:'2025-01-10', donations:4,  eligible:true,  notes:'' },
      { name:'Deepa Bhatt',    blood:'AB-', age:29, gender:'Female', phone:'9801234567', email:'deepa@email.com',  city:'Dehradun',  weight:57, lastDonation:'2024-08-15', donations:2,  eligible:true,  notes:'' },
    ];
    for (const s of seeds) await this.create(s);
  }
}

// Auto-seed when module loads
