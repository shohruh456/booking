import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { HousesController } from './houses.controller.js';
import { HousesService } from './houses.service.js';

@Module({ imports: [DatabaseModule, AuthModule], controllers: [HousesController], providers: [HousesService] })
export class HousesModule {}
