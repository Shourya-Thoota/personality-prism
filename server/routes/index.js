import { Router } from 'express';
import { createProfileRoutes } from './profile.js';
import { createResultsRoutes } from './results.js';
import { createJournalRoutes } from './journal.js';
import { createGoalsRoutes } from './goals.js';
import { createAiDataRoutes } from './ai-data.js';
import { createAiRoutes } from './ai.js';
import { createAccountRoutes } from './account.js';
import { createAuthenticatedBillingRoutes, createBillingRoutes } from './billing.js';

// Public billing routes (options, Stripe webhook) carry no session guard. Every
// other route applies requireAuth itself, so an unknown path still reaches the
// 404 handler instead of answering 401.
export function createApiRoutes({ db, env, requireAuth, openai, stripe, logger = console }) {
  const router = Router();
  const context = { db, env, requireAuth, openai, stripe, logger };

  router.use(createBillingRoutes(context));
  router.use(createProfileRoutes(context));
  router.use(createResultsRoutes(context));
  router.use(createJournalRoutes(context));
  router.use(createGoalsRoutes(context));
  router.use(createAiDataRoutes(context));
  router.use(createAiRoutes(context));
  router.use(createAccountRoutes(context));
  router.use(createAuthenticatedBillingRoutes(context));
  return router;
}
