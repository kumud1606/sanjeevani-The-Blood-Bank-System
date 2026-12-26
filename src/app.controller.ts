import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  root() {
    return {
      status: 'ok',
      app: 'Sanjeevani Blood Bank Management System',
      version: '1.0.0',
      message: 'Sanjeevani API is running',
      endpoints: {
        health: '/api/health',
        login: '/api/auth/login',
      },
      timestamp: new Date().toISOString(),
    };
  }

  @Get('health')
  health() {
    return {
      status: 'ok',
      app: 'Sanjeevani Blood Bank Management System',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  }
}
