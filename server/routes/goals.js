import { Router } from 'express';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { developmentGoals } from '../db/schema.js';
import { HttpError } from '../lib/errors.js';
import { GOAL_STATUSES, parse, parseId, optionalText } from '../lib/validation.js';

const progressSchema = z.coerce.number().min(0).max(100);
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a YYYY-MM-DD date');

const createSchema = z.object({
  title: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(60),
  nextStep: z.string().trim().min(1).max(1000),
  targetDate: dateSchema.nullish().transform((value) => (value ? value : null)),
  progress: progressSchema.default(0),
  status: z.enum(GOAL_STATUSES).default('active'),
  lastReflection: optionalText(2000),
});

const updateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  nextStep: z.string().trim().min(1).max(1000).optional(),
  targetDate: dateSchema.nullish(),
  progress: progressSchema.optional(),
  status: z.enum(GOAL_STATUSES).optional(),
  lastReflection: optionalText(2000),
}).refine((value) => Object.values(value).some((entry) => entry !== undefined), {
  message: 'No supported fields to update',
});

function serialize(row) {
  return { ...row, progress: Number(row.progress) };
}

export function createGoalsRoutes({ db, requireAuth }) {
  const router = Router();

  router.get('/goals', requireAuth, async (req, res) => {
    const rows = await db.select().from(developmentGoals)
      .where(eq(developmentGoals.userId, req.user.id))
      .orderBy(desc(developmentGoals.updatedAt), desc(developmentGoals.id));
    res.json({ goals: rows.map(serialize) });
  });

  router.post('/goals', requireAuth, async (req, res) => {
    const body = parse(createSchema, req.body);
    const [row] = await db.insert(developmentGoals).values({
      userId: req.user.id,
      title: body.title,
      category: body.category,
      nextStep: body.nextStep,
      targetDate: body.targetDate,
      progress: String(body.progress),
      status: body.status,
      lastReflection: body.lastReflection,
    }).returning();
    res.status(201).json({ goal: serialize(row) });
  });

  router.patch('/goals/:id', requireAuth, async (req, res) => {
    const id = parseId(req.params.id);
    const body = parse(updateSchema, req.body);
    const [row] = await db.update(developmentGoals)
      .set({
        ...body,
        ...(body.progress !== undefined ? { progress: String(body.progress) } : {}),
        updatedAt: new Date(),
      })
      .where(and(eq(developmentGoals.id, id), eq(developmentGoals.userId, req.user.id)))
      .returning();
    if (!row) throw new HttpError(404, 'Not found');
    res.json({ goal: serialize(row) });
  });

  router.delete('/goals/:id', requireAuth, async (req, res) => {
    const id = parseId(req.params.id);
    const deleted = await db.delete(developmentGoals)
      .where(and(eq(developmentGoals.id, id), eq(developmentGoals.userId, req.user.id)))
      .returning({ id: developmentGoals.id });
    if (deleted.length === 0) throw new HttpError(404, 'Not found');
    res.json({ deleted: true, id });
  });

  return router;
}
