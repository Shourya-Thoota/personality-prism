import { sql } from 'drizzle-orm';
import {
  pgTable, text, boolean, timestamp, jsonb, integer, bigint, numeric, date,
  index, uniqueIndex, check,
} from 'drizzle-orm/pg-core';

// Better Auth uses text IDs by default. Property names match its Drizzle adapter.
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  twoFactorEnabled: boolean('two_factor_enabled').notNull().default(false),
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
}, (t) => [index('session_user_id_idx').on(t.userId)]);

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [index('account_user_id_idx').on(t.userId), uniqueIndex('account_provider_account_idx').on(t.providerId, t.accountId)]);

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [index('verification_identifier_idx').on(t.identifier)]);

export const twoFactor = pgTable('two_factor', {
  id: text('id').primaryKey(),
  secret: text('secret').notNull(),
  backupCodes: text('backup_codes').notNull(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  verified: boolean('verified').default(true),
  failedVerificationCount: integer('failed_verification_count').default(0),
  lockedUntil: timestamp('locked_until', { withTimezone: true }),
}, (t) => [index('two_factor_user_id_idx').on(t.userId), index('two_factor_secret_idx').on(t.secret)]);

export const userProfiles = pgTable('user_profiles', {
  userId: text('user_id').primaryKey().references(() => user.id, { onDelete: 'cascade' }),
  email: text('email'),
  savedTypes: jsonb('saved_types').notNull().default(sql`'[]'::jsonb`),
  welcomeEmailSent: boolean('welcome_email_sent').notNull().default(false),
  hasPaid: boolean('has_paid').notNull().default(false),
  hasTestsLifetime: boolean('has_tests_lifetime').notNull().default(false),
  stripeCustomerId: text('stripe_customer_id'),
  stripeSessionId: text('stripe_session_id'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  subscriptionStatus: text('subscription_status').notNull().default('none'),
  subscriptionEndDate: timestamp('subscription_end_date', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const subscriptions = pgTable('subscriptions', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  plan: text('plan').notNull(),
  status: text('status').notNull().default('none'),
  currentPeriodEnd: timestamp('current_period_end', { withTimezone: true }),
  providerCustomerId: text('provider_customer_id'),
  providerSubscriptionId: text('provider_subscription_id'),
  providerSessionId: text('provider_session_id'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex('subscriptions_user_plan_idx').on(t.userId, t.plan),
  check('subscriptions_plan_check', sql`${t.plan} in ('tests', 'allaccess')`),
  check('subscriptions_status_check', sql`${t.status} in ('none', 'active', 'canceling', 'past_due', 'canceled')`),
]);

export const stripeWebhookEvents = pgTable('stripe_webhook_events', {
  eventId: text('event_id').primaryKey(),
  type: text('type').notNull(),
  processedAt: timestamp('processed_at', { withTimezone: true }).notNull().defaultNow(),
});

export const aiUsageEvents = pgTable('ai_usage_events', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull().defaultNow(),
  feature: text('feature').notNull(),
}, (t) => [index('ai_usage_user_occurred_idx').on(t.userId, t.occurredAt)]);

export const aiContentReports = pgTable('ai_content_reports', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  feature: text('feature').notNull(),
  contentExcerpt: text('content_excerpt').notNull(),
  reason: text('reason').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('ai_content_reports_user_created_idx').on(t.userId, t.createdAt)]);

// The eight legacy assessments and eight Personality Prism frameworks share one table.
export const frameworkResults = pgTable('framework_results', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  framework: text('framework').notNull(),
  scores: jsonb('scores').notNull().default(sql`'{}'::jsonb`),
  percentages: jsonb('percentages').notNull().default(sql`'{}'::jsonb`),
  dimensionNames: jsonb('dimension_names').notNull().default(sql`'{}'::jsonb`),
  primaryTypeId: text('primary_type_id'),
  primaryTypeName: text('primary_type_name'),
  secondaryTypeId: text('secondary_type_id'),
  secondaryTypeName: text('secondary_type_name'),
  blended: boolean('blended').notNull().default(false),
  confidence: text('confidence'),
  assessmentVersion: text('assessment_version').notNull().default('1.0.0'),
  mood: text('mood'),
  completedAt: timestamp('completed_at', { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('framework_results_user_framework_completed_idx').on(t.userId, t.framework, t.completedAt),
  check('framework_results_framework_check', sql`${t.framework} in ('mbti', 'enneagram', 'big_five', 'disc', 'hexaco', 'hpi', 'sixteenpf', 'mmpi', 'trait_mosaic', 'decision_lens', 'emotional_navigation', 'goal_momentum', 'motive_engine', 'social_signature', 'adaptive_mindset', 'values_compass')`),
]);

export const journalEntries = pgTable('journal_entries', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  title: text('title'),
  content: text('content').notNull(),
  category: text('category').notNull().default('reflection'),
  tags: jsonb('tags').notNull().default(sql`'[]'::jsonb`),
  mood: text('mood'),
  promptUsed: text('prompt_used'),
  personalityType: text('personality_type'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('journal_entries_user_created_idx').on(t.userId, t.createdAt)]);

export const developmentGoals = pgTable('development_goals', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  category: text('category').notNull(),
  nextStep: text('next_step').notNull(),
  targetDate: date('target_date'),
  progress: numeric('progress').notNull().default('0'),
  status: text('status').notNull().default('active'),
  lastReflection: text('last_reflection'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('development_goals_user_updated_idx').on(t.userId, t.updatedAt)]);

export const aiConversations = pgTable('ai_conversations', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  conversationId: text('conversation_id').notNull(),
  weekKey: text('week_key'),
  framework: text('framework'),
  profileLabel: text('profile_label'),
  title: text('title'),
  messages: jsonb('messages').notNull().default(sql`'[]'::jsonb`),
  lastMessageAt: timestamp('last_message_at', { withTimezone: true }).notNull().defaultNow(),
  storageVersion: integer('storage_version').notNull().default(2),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('ai_conversations_user_last_message_idx').on(t.userId, t.lastMessageAt)]);

export const savedAiInsights = pgTable('saved_ai_insights', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  toolMode: text('tool_mode').notNull(),
  headline: text('headline').notNull(),
  summary: text('summary').notNull(),
  sections: jsonb('sections').notNull().default(sql`'[]'::jsonb`),
  nextSteps: jsonb('next_steps').notNull().default(sql`'[]'::jsonb`),
  reflectionQuestion: text('reflection_question').notNull(),
  caution: text('caution').notNull(),
  generatedAt: timestamp('generated_at', { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('saved_ai_insights_user_generated_idx').on(t.userId, t.generatedAt),
  check('saved_ai_insights_mode_check', sql`${t.toolMode} in ('profile_synthesis', 'conversation_prep', 'decision_mirror', 'weekly_reset', 'career_experiment')`),
]);

// Explicit schema map for Better Auth and any Drizzle relational queries.
export const schema = {
  user, session, account, verification, twoFactor, userProfiles, subscriptions,
  stripeWebhookEvents, aiUsageEvents, aiContentReports, frameworkResults,
  journalEntries, developmentGoals, aiConversations, savedAiInsights,
};
