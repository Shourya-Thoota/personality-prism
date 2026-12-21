import { Router } from 'express';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import {
  aiContentReports, aiConversations, aiUsageEvents, developmentGoals, frameworkResults,
  journalEntries, savedAiInsights, subscriptions, user,
} from '../db/schema.js';
import { HttpError } from '../lib/errors.js';
import { ensureProfile } from '../lib/profile.js';
import { loadPlanRows, cancelProviderSubscription } from '../services/subscriptions.js';
import { parse } from '../lib/validation.js';

const deleteSchema = z.object({
  confirmation: z.string().optional(),
});

function cookieNames(env) {
  const secure = String(env.BETTER_AUTH_URL || '').startsWith('https://');
  const prefix = secure ? '__Secure-' : '';
  return [`${prefix}better-auth.session_token`, `${prefix}better-auth.session_data`];
}

// Deleting the identity invalidates every session row, but the browser keeps
// sending stale cookies until they are cleared here.
export function clearSessionCookies(res, env) {
  const secure = String(env.BETTER_AUTH_URL || '').startsWith('https://');
  for (const name of cookieNames(env)) {
    res.append('Set-Cookie', `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`);
  }
}

export function createAccountRoutes({ db, env, stripe, requireAuth }) {
  const router = Router();

  // Replaces exportMyData. Only rows owned by the caller are included, and
  // credential material (password hashes, OAuth tokens, sessions, provider ids)
  // is never exported.
  router.get('/account/export', requireAuth, async (req, res) => {
    const userId = req.user.id;
    const profile = await ensureProfile(db, req.user);
    const [results, journals, goals, conversations, insights, usage, reports, plans] = await Promise.all([
      db.select().from(frameworkResults).where(eq(frameworkResults.userId, userId)).orderBy(desc(frameworkResults.completedAt)),
      db.select().from(journalEntries).where(eq(journalEntries.userId, userId)).orderBy(desc(journalEntries.createdAt)),
      db.select().from(developmentGoals).where(eq(developmentGoals.userId, userId)).orderBy(desc(developmentGoals.updatedAt)),
      db.select().from(aiConversations).where(eq(aiConversations.userId, userId)).orderBy(desc(aiConversations.lastMessageAt)),
      db.select().from(savedAiInsights).where(eq(savedAiInsights.userId, userId)).orderBy(desc(savedAiInsights.generatedAt)),
      db.select({ feature: aiUsageEvents.feature, occurredAt: aiUsageEvents.occurredAt })
        .from(aiUsageEvents).where(eq(aiUsageEvents.userId, userId)),
      db.select({ feature: aiContentReports.feature, reason: aiContentReports.reason, contentExcerpt: aiContentReports.contentExcerpt, createdAt: aiContentReports.createdAt })
        .from(aiContentReports).where(eq(aiContentReports.userId, userId)),
      db.select({
        plan: subscriptions.plan,
        status: subscriptions.status,
        currentPeriodEnd: subscriptions.currentPeriodEnd,
        updatedAt: subscriptions.updatedAt,
      }).from(subscriptions).where(eq(subscriptions.userId, userId)),
    ]);

    res.setHeader('Content-Disposition', `attachment; filename="personalityprism-export-${new Date().toISOString().slice(0, 10)}.json"`);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      exportVersion: 1,
      exportedAt: new Date().toISOString(),
      account: {
        id: req.user.id,
        name: req.user.name ?? null,
        email: req.user.email ?? null,
        emailVerified: Boolean(req.user.emailVerified),
        createdAt: req.user.createdAt ?? null,
      },
      profile: {
        savedTypes: Array.isArray(profile.savedTypes) ? profile.savedTypes : [],
        hasPaid: Boolean(profile.hasPaid),
        hasTestsLifetime: Boolean(profile.hasTestsLifetime),
        subscriptionStatus: profile.subscriptionStatus,
        subscriptionEndDate: profile.subscriptionEndDate,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      },
      data: {
        frameworkResults: results,
        journalEntries: journals,
        developmentGoals: goals.map((row) => ({ ...row, progress: Number(row.progress) })),
        aiConversations: conversations,
        savedAiInsights: insights,
        aiContentReports: reports,
        subscriptions: plans,
        aiUsageEvents: usage,
      },
      note: 'Payment processors may retain separate transaction records as required by law.',
    });
  });

  // Replaces deleteMyAccount. One transaction deletes the identity; every owned
  // row is removed by ON DELETE CASCADE in the same commit.
  router.delete('/account', requireAuth, async (req, res) => {
    const body = parse(deleteSchema, req.body);
    const confirmation = body.confirmation ?? req.query.confirmation;
    if (confirmation !== 'DELETE') {
      throw new HttpError(400, 'Type DELETE to confirm account deletion.', 'confirmation_required');
    }

    // Cancel recurring billing before the identity disappears, so the user is
    // never charged for an account they can no longer reach.
    const plans = await loadPlanRows(db, req.user.id, ['allaccess']);
    if (plans.length > 0) {
      if (!stripe.configured) {
        throw new HttpError(503, 'Subscription could not be canceled.', 'not_configured');
      }
      await cancelProviderSubscription(stripe, req.user.id, plans[0]);
    }

    await db.transaction(async (tx) => {
      const deleted = await tx.delete(user)
        .where(eq(user.id, req.user.id))
        .returning({ id: user.id });
      if (deleted.length === 0) throw new HttpError(404, 'Account not found');
    });

    clearSessionCookies(res, env);
    res.json({
      deleted: true,
      retained: 'Payment processors may retain transaction records when required by law.',
    });
  });

  return router;
}
