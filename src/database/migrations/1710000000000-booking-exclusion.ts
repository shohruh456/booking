import { MigrationInterface, QueryRunner } from 'typeorm';

export class BookingExclusionConstraint1710000000000 implements MigrationInterface {
  name = 'BookingExclusionConstraint1710000000000';
  async up(q: QueryRunner): Promise<void> {
    await q.query('CREATE EXTENSION IF NOT EXISTS btree_gist');
    await q.query("ALTER TABLE bookings ADD CONSTRAINT bookings_no_confirmed_overlap EXCLUDE USING gist (house_id WITH =, daterange(check_in, check_out, '[)') WITH &&) WHERE (status = 'CONFIRMED')");
  }
  async down(q: QueryRunner): Promise<void> { await q.query('ALTER TABLE bookings DROP CONSTRAINT bookings_no_confirmed_overlap'); }
}
