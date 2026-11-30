import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Booking, House, User } from '../common/entities.js';
import { BookingExclusionConstraint1710000000000 } from './migrations/1710000000000-booking-exclusion.js';
import { CreateBookingSchema1709999999999 } from './migrations/1709999999999-create-booking-schema.js';

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [User, House, Booking],
  migrations: [CreateBookingSchema1709999999999, BookingExclusionConstraint1710000000000],
  synchronize: false,
});
