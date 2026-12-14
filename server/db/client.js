import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import { fileURLToPath } from 'node:url';
import { schema } from './schema.js';

export const migrationsFolder = fileURLToPath(new URL('./migrations/', import.meta.url));
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
});
// A lost idle connection must not crash the process or leak connection details.
pool.on('error', () => console.error('An idle database connection was lost.'));
export const db = drizzle(pool, { schema });

// Return false for an incomplete or different migration history. Throw for a
// connection or filesystem error so callers can report unhealthy without
// accidentally treating an inaccessible database as ready.
export async function checkMigrationHistory(databasePool, { allowPending = false } = {}) {
  const expected = readMigrationFiles({ migrationsFolder });
  if (expected.length === 0) return false;
  await databasePool.query('SELECT 1');
  const exists = await databasePool.query("SELECT to_regclass('drizzle.__drizzle_migrations') AS migration_table");
  if (!exists.rows[0]?.migration_table) return allowPending;
  const result = await databasePool.query('SELECT hash, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at, id');
  if (result.rows.length > expected.length || (!allowPending && result.rows.length !== expected.length)) return false;
  return result.rows.every((row, i) => (
    row.hash === expected[i].hash && Number(row.created_at) === expected[i].folderMillis
  ));
}

export async function checkDatabaseReady(databasePool = pool) {
  return checkMigrationHistory(databasePool);
}
