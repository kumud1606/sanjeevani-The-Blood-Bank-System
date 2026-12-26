import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Camp } from './camp.entity';
import { CampsService } from './camps.service';
import { CampsController } from './camps.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Camp])],
  providers: [CampsService],
  controllers: [CampsController],
  exports: [CampsService],
})
export class CampsModule {}
