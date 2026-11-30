import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const db = new EmbeddedPostgres({
  databaseDir: resolve('.local-postgres'),
  user: 'booking_dev',
  password: 'booking-local-dev-only',
  port: 5432,
  authMethod: 'scram-sha-256',
  persistent: true,
  postgresFlags: ['-h', '127.0.0.1'],
  autoRehydrateSymlinks: true,
});

if (!existsSync(resolve('.local-postgres', 'PG_VERSION'))) await db.initialise();
await db.start();

const client = db.getPgClient('postgres', '127.0.0.1');
try {
  await client.connect();
  const result = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', ['booking']);
  if (!result.rowCount) await client.query('CREATE DATABASE booking');
} finally {
  await client.end();
}

console.log('Local PostgreSQL is listening at 127.0.0.1:5432 (database: booking). Press Ctrl+C to stop.');
await new Promise(() => {});
