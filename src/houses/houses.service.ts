import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, House } from '../common/entities.js';
import { CreateHouseDto, HouseQueryDto, UpdateHouseDto } from './house.dto.js';

@Injectable()
export class HousesService {
  constructor(@InjectRepository(House) private readonly houses: Repository<House>, @InjectRepository(Booking) private readonly bookings: Repository<Booking>) {}
  async findAll(query: HouseQueryDto) {
    if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) throw new BadRequestException('minPrice must not exceed maxPrice');
    if ((query.checkIn && !query.checkOut) || (!query.checkIn && query.checkOut)) throw new BadRequestException('Provide both checkIn and checkOut');
    const qb = this.houses.createQueryBuilder('house');
    if (query.city) qb.andWhere('LOWER(house.city) = LOWER(:city)', { city: query.city });
    if (query.minPrice !== undefined) qb.andWhere('house.pricePerNight >= :min', { min: query.minPrice });
    if (query.maxPrice !== undefined) qb.andWhere('house.pricePerNight <= :max', { max: query.maxPrice });
    if (query.checkIn && query.checkOut) {
      this.validateDates(query.checkIn, query.checkOut);
      qb.andWhere(`NOT EXISTS (SELECT 1 FROM bookings b WHERE b.house_id = house.id AND b.status = 'CONFIRMED' AND daterange(b.check_in, b.check_out, '[)') && daterange(CAST(:checkIn AS date), CAST(:checkOut AS date), '[)'))`, { checkIn: query.checkIn, checkOut: query.checkOut });
    }
    return qb.orderBy('house.created_at', 'DESC').take(100).getMany();
  }
  async findOne(id: string) { const house = await this.houses.findOneBy({ id }); if (!house) throw new NotFoundException('House not found'); return house; }
  async create(dto: CreateHouseDto, ownerId: string) { const entity = this.houses.create({ title: dto.title, description: dto.description, city: dto.city, pricePerNight: dto.pricePerNight.toFixed(2), ownerId }); return this.houses.save(entity); }
  async update(id: string, dto: UpdateHouseDto) {
    await this.findOne(id);
    const values: Partial<Pick<House, 'title' | 'description' | 'city' | 'pricePerNight'>> = {};
    if (dto.title !== undefined) values.title = dto.title;
    if (dto.description !== undefined) values.description = dto.description;
    if (dto.city !== undefined) values.city = dto.city;
    if (dto.pricePerNight !== undefined) values.pricePerNight = dto.pricePerNight.toFixed(2);
    await this.houses.update({ id }, values); return this.findOne(id);
  }
  async remove(id: string) {
    await this.findOne(id);
    try { await this.houses.delete({ id }); }
    catch (error) {
      if ((error as { driverError?: { code?: string } }).driverError?.code === '23503') throw new ConflictException('House has bookings and cannot be deleted');
      throw error;
    }
  }
  private validateDates(checkIn: string, checkOut: string) {
    const start = Date.parse(`${checkIn}T00:00:00Z`), end = Date.parse(`${checkOut}T00:00:00Z`), today = new Date(); today.setUTCHours(0, 0, 0, 0);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < today.getTime() || end <= start) throw new BadRequestException('Dates must be valid, future dates, with checkOut after checkIn');
  }
}
