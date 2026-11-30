import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { Role } from '../common/entities.js';
import { JwtAuthGuard, RolesGuard } from '../auth/guards.js';
import { Roles } from '../auth/roles.js';
import { CreateBookingDto } from './booking.dto.js';
import { BookingsService } from './bookings.service.js';

@ApiTags('Bookings') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}
  @Post() @ApiOperation({ summary: 'Создать и подтвердить бронь; стоимость рассчитывается по числу ночей' }) @ApiResponse({ status: 201 }) @ApiResponse({ status: 409, description: 'Даты заняты' })
  create(@Body() dto: CreateBookingDto, @Req() req: Request & { user: { id: string } }) { return this.bookings.create(req.user.id, dto); }
  @Get('mine') @ApiOperation({ summary: 'Только собственные брони' }) findMine(@Req() req: Request & { user: { id: string } }) { return this.bookings.findMine(req.user.id); }
  @Get() @UseGuards(RolesGuard) @Roles(Role.ADMIN) @ApiOperation({ summary: 'Все брони (только ADMIN)' }) @ApiResponse({ status: 403, description: 'Только ADMIN' }) findAll() { return this.bookings.findAll(); }
  @Delete(':id') @ApiOperation({ summary: 'Отменить свою бронь; ADMIN может отменить любую' }) @ApiResponse({ status: 200 })
  cancel(@Param('id', ParseUUIDPipe) id: string, @Req() req: Request & { user: { id: string; role: Role } }) { return this.bookings.cancel(id, req.user.id, req.user.role); }
}
