import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CampsService } from './camps.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('camps')
@UseGuards(JwtAuthGuard)
export class CampsController {
  constructor(private readonly service: CampsService) {}

  @Get()
  findAll(@Query('status') status?: string) { return this.service.findAll(status); }

  @Get('stats')
  getStats() { return this.service.getStats(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.service.findOne(+id); }

  @Post()
  create(@Body() body: any) { return this.service.create(body); }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.service.update(+id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.service.remove(+id); }
}
