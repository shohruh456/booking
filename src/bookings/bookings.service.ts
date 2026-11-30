import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Booking, BookingStatus, House, Role } from '../common/entities.js';
import { CreateBookingDto } from './booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource, @InjectRepository(Booking) private readonly bookings: Repository<Booking>) {}

  async create(userId: string, dto: CreateBookingDto) {
    this.validateDates(dto.checkIn, dto.checkOut);
    try {
      return await this.dataSource.transaction('SERIALIZABLE', async (manager) => {
        const house = await manager.getRepository(House).findOneBy({ id: dto.houseId });
        if (!house) throw new NotFoundException('House not found');
        const nights = (Date.parse(`${dto.checkOut}T00:00:00Z`) - Date.parse(`${dto.checkIn}T00:00:00Z`)) / 86_400_000;
        // Деньги считаются целыми центами, чтобы не накапливать ошибки float.
        const [whole, fraction = ''] = house.pricePerNight.split('.');
        const centsPerNight = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0').slice(0, 2));
        const totalCents = centsPerNight * BigInt(nights);
        const total = `${totalCents / 100n}.${(totalCents % 100n).toString().padStart(2, '0')}`;
        const booking = manager.getRepository(Booking).create({ userId, houseId: house.id, checkIn: dto.checkIn, checkOut: dto.checkOut, totalPrice: total, status: BookingStatus.CONFIRMED });
        return manager.getRepository(Booking).save(booking);
      });
    } catch (error) {
      const code = (error as { code?: string; driverError?: { code?: string } }).driverError?.code ?? (error as { code?: string }).code;
      if (code === '23P01') throw new ConflictException('House is already booked for these dates');
      if (code === '40001') throw new ConflictException('Booking conflict; retry the request');
      throw error;
    }
  }
  async findMine(userId: string) { return this.bookings.find({ where: { userId }, relations: { house: true }, order: { createdAt: 'DESC' } }); }
  async findAll() { return this.bookings.find({ relations: { house: true, user: true }, order: { createdAt: 'DESC' } }); }
  async cancel(id: string, userId: string, role: Role) {
    const where = role === Role.ADMIN ? { id } : { id, userId };
    const booking = await this.bookings.findOneBy(where);
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status === BookingStatus.CANCELLED) return booking;
    booking.status = BookingStatus.CANCELLED;
    return this.bookings.save(booking);
  }
  private validateDates(checkIn: string, checkOut: string) {
    const start = Date.parse(`${checkIn}T00:00:00Z`), end = Date.parse(`${checkOut}T00:00:00Z`), today = new Date(); today.setUTCHours(0, 0, 0, 0);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < today.getTime() || end <= start) throw new BadRequestException('Dates must be valid, checkIn cannot be in the past, and checkOut must be later');
  }
}
