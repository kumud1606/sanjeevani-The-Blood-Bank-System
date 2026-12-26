import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DonorsModule } from './donors/donors.module';
import { RequestsModule } from './requests/requests.module';
import { InventoryModule } from './inventory/inventory.module';
import { CampsModule } from './camps/camps.module';
import { ActivityModule } from './activity/activity.module';
import { AppController } from './app.controller';

// Entities
import { User } from './users/user.entity';
import { Donor } from './donors/donor.entity';
import { BloodRequest } from './requests/request.entity';
import { Inventory } from './inventory/inventory.entity';
import { Camp } from './camps/camp.entity';
import { Activity } from './activity/activity.entity';

@Module({
  imports: [
    // Load .env file
    ConfigModule.forRoot({ isGlobal: true }),

    // PostgreSQL connection via TypeORM
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: +config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USER', 'postgres'),
        password: config.get('DB_PASS', 'postgres'),
        database: config.get('DB_NAME', 'sanjeevani'),
        entities: [User, Donor, BloodRequest, Inventory, Camp, Activity],
        // synchronize: true creates/updates tables automatically from entities
        // Set to false in production and use migrations instead
        synchronize: true,
        logging: false,
      }),
      inject: [ConfigService],
    }),

    AuthModule,
    UsersModule,
    DonorsModule,
    RequestsModule,
    InventoryModule,
    CampsModule,
    ActivityModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
