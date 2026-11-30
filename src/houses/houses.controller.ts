import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../common/entities.js';
import { JwtAuthGuard, RolesGuard } from '../auth/guards.js';
import { Roles } from '../auth/roles.js';
import { CreateHouseDto, HouseQueryDto, UpdateHouseDto } from './house.dto.js';
import { HousesService } from './houses.service.js';

@ApiTags('Houses') @Controller('houses')
export class HousesController {
  constructor(private readonly houses: HousesService) {}
  @Get() @ApiOperation({ summary: 'Список домов, фильтр по городу, цене и доступности' }) @ApiResponse({ status: 200, description: 'Не более 100 карточек' })
  findAll(@Query() query: HouseQueryDto) { return this.houses.findAll(query); }
  @Get(':id') @ApiOperation({ summary: 'Карточка жилья' }) findOne(@Param('id', ParseUUIDPipe) id: string) { return this.houses.findOne(id); }
  @Post() @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.ADMIN) @ApiBearerAuth() @ApiOperation({ summary: 'Создать карточку (только ADMIN)' }) @ApiResponse({ status: 201 }) @ApiResponse({ status: 403, description: 'Только ADMIN' })
  create(@Body() dto: CreateHouseDto, @Req() req: Request & { user: { id: string } }) { return this.houses.create(dto, req.user.id); }
  @Patch(':id') @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.ADMIN) @ApiBearerAuth() @ApiOperation({ summary: 'Изменить карточку (только ADMIN)' }) @ApiResponse({ status: 200 }) @ApiResponse({ status: 403, description: 'Только ADMIN' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateHouseDto) { return this.houses.update(id, dto); }
  @Delete(':id') @HttpCode(204) @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.ADMIN) @ApiBearerAuth() @ApiOperation({ summary: 'Удалить карточку (только ADMIN)' }) @ApiResponse({ status: 204 }) @ApiResponse({ status: 403, description: 'Только ADMIN' })
  remove(@Param('id', ParseUUIDPipe) id: string) { return this.houses.remove(id); }
}
