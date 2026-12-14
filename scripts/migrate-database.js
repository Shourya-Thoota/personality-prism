import { pathToFileURL } from 'node:url';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { pool, migrationsFolder, checkDatabaseReady, checkMigrationHistory } from '../server/db/client.js';

// A session lock covers Drizzle's complete migration run. The same checked-out
// connection must hold the lock and execute migrations until it is released.
const LOCK_CLASS = 1346457171;
const LOCK_RESOURCE = 1;
export async function runMigrations(databasePool = pool, migrateDatabase = migrate, checkHistory = checkMigrationHistory) {
  const client = await databasePool.connect();
  let locked = false;
  try {
    await client.query('SELECT pg_advisory_lock($1, $2)', [LOCK_CLASS, LOCK_RESOURCE]);
    locked = true;
    if (!await checkHistory(client, { allowPending: true })) throw new Error('Database migration history does not match the checked-in migrations');
    await migrateDatabase(drizzle(client), { migrationsFolder });
    if (!await checkHistory(client)) throw new Error('Database migrations are incomplete');
  } finally {
    let releaseError;
    try {
      if (locked) {
        const result = await client.query('SELECT pg_advisory_unlock($1, $2) AS unlocked', [LOCK_CLASS, LOCK_RESOURCE]);
        if (result.rows[0]?.unlocked !== true) throw new Error('Failed to release database migration lock');
      }
    } catch (error) {
      // Destroy a connection with an uncertain lock state; never return it to the pool.
      releaseError = error;
      throw error;
    } finally {
      client.release(releaseError);
    }
  }
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required to run database migrations');
  try {
    await runMigrations();
    if (!await checkDatabaseReady()) throw new Error('Database migration history does not match the checked-in migrations');
    console.log('Database migrations are ready.');
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => {
    // Avoid logging database URLs or credentials from driver errors.
    console.error('Database migration failed. Check database access and migration logs.');
    process.exitCode = 1;
  });
}
