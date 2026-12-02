import EmbeddedPostgres from 'embedded-postgres';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const localEnvPath = resolve('.env.local');
const dataDir = resolve('.local-postgres');
const oldLocalDatabasePassword = 'booking-local-dev-only';

if (!existsSync(localEnvPath)) {
  const password = existsSync(resolve(dataDir, 'PG_VERSION')) ? oldLocalDatabasePassword : randomBytes(24).toString('hex');
  const databaseUrl = `postgresql://booking_dev:${password}@127.0.0.1:5432/booking`;
  const envText = [
    `DATABASE_URL=${databaseUrl}`,
    `JWT_ACCESS_SECRET=${randomBytes(48).toString('base64url')}`,
    `JWT_REFRESH_SECRET=${randomBytes(48).toString('base64url')}`,
    'PORT=3000',
    'CORS_ORIGINS=http://localhost:3000',
  ].join('\n') + '\n';
  writeFileSync(localEnvPath, envText, { mode: 0o600 });
}

// Read only this tool-generated dotenv file. All values are simple key/value strings.
const localEnv = Object.fromEntries(readFileSync(localEnvPath, 'utf8').split(/\r?\n/)
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => { const index = line.indexOf('='); return [line.slice(0, index), line.slice(index + 1)]; }));
const databaseUrl = new URL(localEnv.DATABASE_URL);
if (databaseUrl.hostname !== '127.0.0.1' || databaseUrl.pathname !== '/booking' || databaseUrl.username !== 'booking_dev') {
  throw new Error('.env.local must point to the local booking database at 127.0.0.1');
}

process.env.DATABASE_URL = localEnv.DATABASE_URL;
process.env.JWT_ACCESS_SECRET ??= localEnv.JWT_ACCESS_SECRET;
process.env.JWT_REFRESH_SECRET ??= localEnv.JWT_REFRESH_SECRET;
process.env.PORT ??= localEnv.PORT ?? '3000';
process.env.CORS_ORIGINS ??= localEnv.CORS_ORIGINS ?? 'http://localhost:3000';

const db = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: databaseUrl.username,
  password: decodeURIComponent(databaseUrl.password),
  port: Number(databaseUrl.port || 5432),
  authMethod: 'scram-sha-256',
  persistent: true,
  postgresFlags: ['-h', '127.0.0.1'],
  autoRehydrateSymlinks: true,
});

if (!existsSync(resolve(dataDir, 'PG_VERSION'))) await db.initialise();
await db.start();

const client = db.getPgClient('postgres', '127.0.0.1');
try {
  await client.connect();
  const result = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', ['booking']);
  if (!result.rowCount) await client.query('CREATE DATABASE booking');
} finally {
  await client.end();
}

const { default: dataSource } = await import('../dist/database/data-source.js');
try {
  await dataSource.initialize();
  await dataSource.runMigrations();
} finally {
  if (dataSource.isInitialized) await dataSource.destroy();
}

await import('../dist/main.js');
console.log(`Booking API ready at http://localhost:${process.env.PORT}/api/docs`);
