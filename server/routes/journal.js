import { Router } from 'express';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { journalEntries } from '../db/schema.js';
import { HttpError } from '../lib/errors.js';
import { JOURNAL_CATEGORIES, parse, parseId, optionalText } from '../lib/validation.js';

const createSchema = z.object({
  title: optionalText(200),
  content: z.string().trim().min(1).max(20000),
  category: z.enum(JOURNAL_CATEGORIES).default('reflection'),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  mood: optionalText(40),
  promptUsed: optionalText(500),
  personalityType: optionalText(32),
});

const updateSchema = z.object({
  title: z.string().trim().max(200).nullable().optional(),
  content: z.string().trim().min(1).max(20000).optional(),
  category: z.enum(JOURNAL_CATEGORIES).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  mood: z.string().trim().max(40).nullable().optional(),
  promptUsed: z.string().trim().max(500).nullable().optional(),
  personalityType: z.string().trim().max(32).nullable().optional(),
}).refine((value) => Object.values(value).some((entry) => entry !== undefined), {
  message: 'No supported fields to update',
});

export function createJournalRoutes({ db, requireAuth }) {
  const router = Router();

  router.get('/journal', requireAuth, async (req, res) => {
    const rows = await db.select().from(journalEntries)
      .where(eq(journalEntries.userId, req.user.id))
      .orderBy(desc(journalEntries.createdAt), desc(journalEntries.id));
    res.json({ entries: rows });
  });

  router.post('/journal', requireAuth, async (req, res) => {
    const body = parse(createSchema, req.body);
    const [row] = await db.insert(journalEntries).values({
      userId: req.user.id,
      title: body.title,
      content: body.content,
      category: body.category,
      tags: body.tags,
      mood: body.mood,
      promptUsed: body.promptUsed,
      personalityType: body.personalityType,
    }).returning();
    res.status(201).json({ entry: row });
  });

  router.patch('/journal/:id', requireAuth, async (req, res) => {
    const id = parseId(req.params.id);
    const body = parse(updateSchema, req.body);
    const [row] = await db.update(journalEntries)
      .set({ ...body, updatedAt: new Date() })
      .where(and(eq(journalEntries.id, id), eq(journalEntries.userId, req.user.id)))
      .returning();
    if (!row) throw new HttpError(404, 'Not found');
    res.json({ entry: row });
  });

  router.delete('/journal/:id', requireAuth, async (req, res) => {
    const id = parseId(req.params.id);
    const deleted = await db.delete(journalEntries)
      .where(and(eq(journalEntries.id, id), eq(journalEntries.userId, req.user.id)))
      .returning({ id: journalEntries.id });
    if (deleted.length === 0) throw new HttpError(404, 'Not found');
    res.json({ deleted: true, id });
  });

  return router;
}
