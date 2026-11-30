import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking, House, User } from '../common/entities.js';

@Module({ imports: [TypeOrmModule.forFeature([User, House, Booking])], exports: [TypeOrmModule] })
export class DatabaseModule {}
