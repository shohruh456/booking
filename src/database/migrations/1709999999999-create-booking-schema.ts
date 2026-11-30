import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBookingSchema1709999999999 implements MigrationInterface {
  name = 'CreateBookingSchema1709999999999';
  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TYPE users_role_enum AS ENUM ('USER', 'ADMIN')`);
    await q.query(`CREATE TYPE bookings_status_enum AS ENUM ('CONFIRMED', 'CANCELLED')`);
    await q.query(`CREATE TABLE users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email varchar NOT NULL,
      password_hash text NOT NULL, role users_role_enum NOT NULL DEFAULT 'USER',
      refresh_token_hash text, created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT users_email_uq UNIQUE (email))`);
    await q.query(`CREATE TABLE houses (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title varchar(160) NOT NULL,
      description text NOT NULL, city varchar(100) NOT NULL,
      price_per_night numeric(10,2) NOT NULL CHECK (price_per_night > 0), owner_id uuid NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT houses_owner_fk FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE RESTRICT)`);
    await q.query(`CREATE TABLE bookings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), house_id uuid NOT NULL, user_id uuid NOT NULL,
      check_in date NOT NULL, check_out date NOT NULL, total_price numeric(12,2) NOT NULL CHECK (total_price >= 0),
      status bookings_status_enum NOT NULL DEFAULT 'CONFIRMED', created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT bookings_valid_dates CHECK (check_out > check_in),
      CONSTRAINT bookings_house_fk FOREIGN KEY (house_id) REFERENCES houses(id) ON DELETE RESTRICT,
      CONSTRAINT bookings_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT)`);
    await q.query('CREATE INDEX bookings_house_checkin_idx ON bookings(house_id, check_in)');
    await q.query('CREATE INDEX bookings_user_created_idx ON bookings(user_id, created_at DESC)');
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query('DROP TABLE bookings'); await q.query('DROP TABLE houses'); await q.query('DROP TABLE users');
    await q.query('DROP TYPE bookings_status_enum'); await q.query('DROP TYPE users_role_enum');
  }
}
