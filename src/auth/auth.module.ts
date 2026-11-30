import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { DatabaseModule } from '../database/database.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard, RolesGuard } from './guards.js';
import { AccessStrategy, RefreshStrategy } from './strategies.js';

@Module({ imports: [DatabaseModule, PassportModule, JwtModule.register({})], controllers: [AuthController], providers: [AuthService, AccessStrategy, RefreshStrategy, JwtAuthGuard, RolesGuard], exports: [JwtAuthGuard, RolesGuard] })
export class AuthModule {}
