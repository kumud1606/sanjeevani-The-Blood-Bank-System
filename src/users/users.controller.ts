import { Controller, Get, Post, Body, Param, Put, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles('Admin')
  findAll() { return this.usersService.findAll(); }

  @Post()
  @Roles('Admin')
  create(@Body() body: any) { return this.usersService.create(body); }

  @Put(':id')
  @Roles('Admin')
  update(@Param('id') id: string, @Body() body: any) {
    return this.usersService.update(+id, body);
  }
}
