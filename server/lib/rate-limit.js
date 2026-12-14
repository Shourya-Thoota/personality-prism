import { sql } from 'drizzle-orm';
import { aiContentReports, aiUsageEvents } from '../db/schema.js';

export const AI_LIMITS = { perHour: 30, perDay: 100 };
export const REPORT_LIMITS = { perHour: 10 };

// Serialize every quota decision for one user on the profile row. A plain
// count-then-insert lets two concurrent requests both pass the check, so the
// check and the write must run under one row lock inside one transaction. The
// lock is released when the transaction ends, and a lock failure aborts the
// request instead of allowing it through.
async function lockUserQuota(client, userId) {
  await client.execute(sql`insert into user_profiles (user_id) values (${userId}) on conflict (user_id) do nothing`);
  await client.execute(sql`select user_id from user_profiles where user_id = ${userId} for update`);
}

export function consumeAiQuota(db, userId, feature, limits = AI_LIMITS) {
  return db.transaction(async (tx) => {
    await lockUserQuota(tx, userId);
    const { rows } = await tx.execute(sql`
      select
        count(*) filter (where occurred_at >= now() - interval '1 hour') as hour_count,
        count(*) filter (where occurred_at >= now() - interval '24 hours') as day_count
      from ai_usage_events
      where user_id = ${userId}`);
    const row = rows[0] ?? {};
    const hourCount = Number(row.hour_count ?? 0);
    const dayCount = Number(row.day_count ?? 0);
    if (hourCount >= limits.perHour) {
      return { allowed: false, hourCount, dayCount, reason: 'hour', retryAfterSeconds: 3600 };
    }
    if (dayCount >= limits.perDay) {
      return { allowed: false, hourCount, dayCount, reason: 'day', retryAfterSeconds: 86400 };
    }
    await tx.insert(aiUsageEvents).values({ userId, feature });
    return { allowed: true, hourCount: hourCount + 1, dayCount: dayCount + 1 };
  });
}

export function consumeReportQuota(db, userId, limits = REPORT_LIMITS) {
  return db.transaction(async (tx) => {
    await lockUserQuota(tx, userId);
    const { rows } = await tx.execute(sql`
      select count(*) filter (where created_at >= now() - interval '1 hour') as hour_count
      from ai_content_reports
      where user_id = ${userId}`);
    const hourCount = Number(rows[0]?.hour_count ?? 0);
    if (hourCount >= limits.perHour) return { allowed: false, hourCount };
    return { allowed: true, hourCount: hourCount + 1 };
  });
}

export function recordAiReport(db, values) {
  return db.insert(aiContentReports).values(values).returning();
}
