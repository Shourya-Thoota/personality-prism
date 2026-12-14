import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import pg from 'pg';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import { getTableColumns, getTableName } from 'drizzle-orm';
import { pool, migrationsFolder, checkDatabaseReady } from '../server/db/client.js';
import { schema } from '../server/db/schema.js';
import { runMigrations } from '../scripts/migrate-database.js';

test.after(async () => pool.end());

test('initial migrations execute on PostgreSQL and enforce relationships and constraints', async () => {
  const db = new PGlite();
  try {
    const migrations = readMigrationFiles({ migrationsFolder });
    assert.ok(migrations.length > 0);
    for (const migration of migrations) {
      for (const statement of migration.sql) {
        if (statement.trim()) await db.exec(statement);
      }
    }
    const tables = await db.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public'");
    for (const table of Object.values(schema)) {
      const name = getTableName(table);
      assert.ok(tables.rows.some((row) => row.tablename === name), `missing table ${name}`);
      const columns = await db.query('SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = $2 ORDER BY column_name', ['public', name]);
      const actual = columns.rows.map((row) => row.column_name).sort();
      const expected = Object.values(getTableColumns(table)).map((column) => column.name).sort();
      assert.deepEqual(actual, expected, `columns differ for ${name}`);
    }
    await db.query('INSERT INTO "user" (id, name, email) VALUES ($1, $2, $3)', ['u1', 'Test User', 'user@example.com']);
    await db.query("INSERT INTO subscriptions (user_id, plan) VALUES ('u1', 'allaccess')");
    await assert.rejects(() => db.query("INSERT INTO subscriptions (user_id, plan) VALUES ('u1', 'allaccess')"));
    await assert.rejects(() => db.query("INSERT INTO framework_results (user_id, framework) VALUES ('u1', 'invalid')"));
    for (const framework of ['mbti', 'enneagram', 'big_five', 'disc', 'hexaco', 'hpi', 'sixteenpf', 'mmpi', 'trait_mosaic', 'decision_lens', 'emotional_navigation', 'goal_momentum', 'motive_engine', 'social_signature', 'adaptive_mindset', 'values_compass']) {
      await db.query('INSERT INTO framework_results (user_id, framework) VALUES ($1, $2)', ['u1', framework]);
    }
    await db.query("INSERT INTO ai_usage_events (user_id, feature) VALUES ('u1', 'coach')");
    await db.query("DELETE FROM \"user\" WHERE id = 'u1'");
    for (const name of ['subscriptions', 'framework_results', 'ai_usage_events']) {
      const rows = await db.query(`SELECT count(*) AS count FROM ${name}`);
      assert.equal(Number(rows.rows[0].count), 0, `${name} should cascade`);
    }
  } finally {
    await db.close();
  }
});

test('migration runner applies migrations over a PostgreSQL wire connection and is repeatable', async () => {
  const database = new PGlite();
  const socketDirectory = await mkdtemp(join(tmpdir(), 'pansophy-pg-'));
  const server = new PGLiteSocketServer({ db: database, path: join(socketDirectory, '.s.PGSQL.5432') });
  await server.start();
  const testPool = new pg.Pool({ host: socketDirectory, user: 'postgres', database: 'postgres', max: 1 });
  try {
    await runMigrations(testPool);
    assert.equal(await checkDatabaseReady(testPool), true);
    await runMigrations(testPool);
    assert.equal(await checkDatabaseReady(testPool), true);
  } finally {
    await testPool.end();
    await server.stop();
    await database.close();
    await rm(socketDirectory, { recursive: true, force: true });
  }
});

test('migration readiness checks connectivity and every expected migration hash', async () => {
  const migrations = readMigrationFiles({ migrationsFolder });
  const rows = migrations.map(({ hash, folderMillis }) => ({ hash, created_at: folderMillis }));
  let mode = 'ready';
  const database = {
    async query(sql) {
      if (mode === 'offline') throw new Error('offline');
      if (sql === 'SELECT 1') return { rows: [{}] };
      if (sql.includes('to_regclass')) return { rows: [{ migration_table: mode === 'missing' ? null : 'drizzle.__drizzle_migrations' }] };
      return { rows: mode === 'wrong' ? [{ hash: 'different', created_at: 0 }] : rows };
    },
  };
  assert.equal(await checkDatabaseReady(database), true);
  mode = 'missing'; assert.equal(await checkDatabaseReady(database), false);
  mode = 'wrong'; assert.equal(await checkDatabaseReady(database), false);
  mode = 'offline'; await assert.rejects(() => checkDatabaseReady(database));
});

test('migration lock and migration share one checked-out connection', async () => {
  const calls = [];
  const client = {
    async query(sql) { calls.push(sql); return { rows: [{ unlocked: true }] }; },
    release(error) { calls.push(error ? 'destroy' : 'release'); },
  };
  await runMigrations({ connect: async () => client }, async (database, options) => {
    assert.ok(database);
    assert.equal(options.migrationsFolder, migrationsFolder);
    calls.push('migrate');
  }, async () => true);
  assert.deepEqual(calls, ['SELECT pg_advisory_lock($1, $2)', 'migrate', 'SELECT pg_advisory_unlock($1, $2) AS unlocked', 'release']);
});

test('failed migrations unlock and fail instead of reporting success', async () => {
  const calls = [];
  const client = {
    async query(sql) { calls.push(sql); return { rows: [{ unlocked: true }] }; },
    release(error) { calls.push(error ? 'destroy' : 'release'); },
  };
  await assert.rejects(() => runMigrations({ connect: async () => client }, async () => { throw new Error('migration failed'); }, async () => true), /migration failed/);
  assert.deepEqual(calls, ['SELECT pg_advisory_lock($1, $2)', 'SELECT pg_advisory_unlock($1, $2) AS unlocked', 'release']);
});

test('changed migration history is rejected before migration', async () => {
  let migrated = false;
  let unlocked = false;
  const client = {
    async query(sql) {
      if (sql.includes('unlock')) unlocked = true;
      return { rows: [{ unlocked: true }] };
    },
    release() {},
  };
  await assert.rejects(() => runMigrations({ connect: async () => client }, async () => { migrated = true; }, async () => false), /history does not match/);
  assert.equal(migrated, false);
  assert.equal(unlocked, true);
});

test('a failed unlock destroys the connection', async () => {
  let destroyed = false;
  const client = {
    async query(sql) { return { rows: [{ unlocked: !sql.includes('unlock') }] }; },
    release(error) { destroyed = Boolean(error); },
  };
  await assert.rejects(() => runMigrations({ connect: async () => client }, async () => {}, async () => true), /Failed to release/);
  assert.equal(destroyed, true);
});
