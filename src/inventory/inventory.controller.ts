import { Controller, Get, Put, Post, Body, Param, UseGuards } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('inventory')
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private readonly service: InventoryService) {}

  @Get()
  findAll() { return this.service.findAll(); }

  @Get('summary')
  getSummary() { return this.service.getSummary(); }

  @Get(':bloodType')
  findOne(@Param('bloodType') bt: string) { return this.service.findByBloodType(bt); }

  @Put(':bloodType/units')
  updateUnits(@Param('bloodType') bt: string, @Body() body: { units: number }) {
    return this.service.updateUnits(bt, body.units);
  }

  @Post(':bloodType/add')
  addUnits(@Param('bloodType') bt: string, @Body() body: { amount: number }) {
    return this.service.addUnits(bt, body.amount);
  }

  @Post(':bloodType/deduct')
  deductUnits(@Param('bloodType') bt: string, @Body() body: { amount: number }) {
    return this.service.deductUnits(bt, body.amount);
  }
}
