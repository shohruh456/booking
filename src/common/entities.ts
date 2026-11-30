import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export enum Role { USER = 'USER', ADMIN = 'ADMIN' }
export enum BookingStatus { CONFIRMED = 'CONFIRMED', CANCELLED = 'CANCELLED' }

@Entity('users')
@Index('users_email_uq', ['email'], { unique: true })
export class User {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ unique: true }) email!: string;
  @Column({ name: 'password_hash', select: false }) passwordHash!: string;
  @Column({ type: 'enum', enum: Role, default: Role.USER }) role!: Role;
  @Column({ name: 'refresh_token_hash', type: 'text', nullable: true, select: false }) refreshTokenHash!: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @OneToMany(() => House, (house) => house.owner) houses!: House[];
  @OneToMany(() => Booking, (booking) => booking.user) bookings!: Booking[];
}

@Entity('houses')
export class House {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ length: 160 }) title!: string;
  @Column({ type: 'text' }) description!: string;
  @Column({ length: 100 }) city!: string;
  @Column({ type: 'numeric', precision: 10, scale: 2, name: 'price_per_night' }) pricePerNight!: string;
  @Column({ name: 'owner_id', type: 'uuid' }) ownerId!: string;
  @ManyToOne(() => User, (user) => user.houses, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'owner_id' }) owner!: User;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date;
}

@Entity('bookings')
@Index('bookings_house_checkin_idx', ['houseId', 'checkIn'])
export class Booking {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'house_id', type: 'uuid' }) houseId!: string;
  @ManyToOne(() => House, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'house_id' }) house!: House;
  @Column({ name: 'user_id', type: 'uuid' }) userId!: string;
  @ManyToOne(() => User, (user) => user.bookings, { onDelete: 'RESTRICT' }) @JoinColumn({ name: 'user_id' }) user!: User;
  @Column({ name: 'check_in', type: 'date' }) checkIn!: string;
  @Column({ name: 'check_out', type: 'date' }) checkOut!: string;
  @Column({ name: 'total_price', type: 'numeric', precision: 12, scale: 2 }) totalPrice!: string;
  @Column({ type: 'enum', enum: BookingStatus, default: BookingStatus.CONFIRMED }) status!: BookingStatus;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date;
}
