import { Router } from 'express';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { aiConversations, savedAiInsights } from '../db/schema.js';
import { HttpError } from '../lib/errors.js';
import { INSIGHT_MODES, parse, parseId, optionalText } from '../lib/validation.js';

const messageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string().max(8000),
}).passthrough();

const conversationCreateSchema = z.object({
  conversationId: z.string().trim().min(1).max(200).optional(),
  weekKey: optionalText(40),
  framework: optionalText(40),
  profileLabel: optionalText(120),
  title: optionalText(200),
  messages: z.array(messageSchema).max(400).default([]),
});

const conversationUpdateSchema = z.object({
  weekKey: z.string().trim().max(40).nullable().optional(),
  framework: z.string().trim().max(40).nullable().optional(),
  profileLabel: z.string().trim().max(120).nullable().optional(),
  title: z.string().trim().max(200).nullable().optional(),
  messages: z.array(messageSchema).max(400).optional(),
}).refine((value) => Object.values(value).some((entry) => entry !== undefined), {
  message: 'No supported fields to update',
});

const sectionSchema = z.object({
  title: z.string().trim().min(1).max(120),
  guidance: z.string().trim().min(1).max(700),
});

const insightCreateSchema = z.object({
  toolMode: z.enum(INSIGHT_MODES),
  headline: z.string().trim().min(1).max(180),
  summary: z.string().trim().min(1).max(1200),
  sections: z.array(sectionSchema).min(2).max(5),
  nextSteps: z.array(z.string().trim().min(1).max(400)).min(2).max(5),
  reflectionQuestion: z.string().trim().min(1).max(500),
  caution: z.string().trim().min(1).max(500),
  generatedAt: z.coerce.date().optional(),
});

export function createAiDataRoutes({ db, requireAuth }) {
  const router = Router();

  router.get('/ai/conversations', requireAuth, async (req, res) => {
    const rows = await db.select().from(aiConversations)
      .where(eq(aiConversations.userId, req.user.id))
      .orderBy(desc(aiConversations.lastMessageAt), desc(aiConversations.id));
    res.json({ conversations: rows });
  });

  router.post('/ai/conversations', requireAuth, async (req, res) => {
    const body = parse(conversationCreateSchema, req.body);
    const messages = body.messages;
    const lastMessage = [...messages].reverse().find((message) => typeof message.content === 'string');
    const [row] = await db.insert(aiConversations).values({
      userId: req.user.id,
      conversationId: body.conversationId ?? crypto.randomUUID(),
      weekKey: body.weekKey,
      framework: body.framework,
      profileLabel: body.profileLabel,
      title: body.title ?? (lastMessage ? lastMessage.content.slice(0, 80) : null),
      messages,
    }).returning();
    res.status(201).json({ conversation: row });
  });

  router.patch('/ai/conversations/:id', requireAuth, async (req, res) => {
    const id = parseId(req.params.id);
    const body = parse(conversationUpdateSchema, req.body);
    const [row] = await db.update(aiConversations)
      .set({ ...body, lastMessageAt: new Date() })
      .where(and(eq(aiConversations.id, id), eq(aiConversations.userId, req.user.id)))
      .returning();
    if (!row) throw new HttpError(404, 'Not found');
    res.json({ conversation: row });
  });

  router.delete('/ai/conversations/:id', requireAuth, async (req, res) => {
    const id = parseId(req.params.id);
    const deleted = await db.delete(aiConversations)
      .where(and(eq(aiConversations.id, id), eq(aiConversations.userId, req.user.id)))
      .returning({ id: aiConversations.id });
    if (deleted.length === 0) throw new HttpError(404, 'Not found');
    res.json({ deleted: true, id });
  });

  router.get('/ai/insights', requireAuth, async (req, res) => {
    const rows = await db.select().from(savedAiInsights)
      .where(eq(savedAiInsights.userId, req.user.id))
      .orderBy(desc(savedAiInsights.generatedAt), desc(savedAiInsights.id));
    res.json({ insights: rows });
  });

  router.post('/ai/insights', requireAuth, async (req, res) => {
    const body = parse(insightCreateSchema, req.body);
    const [row] = await db.insert(savedAiInsights).values({
      userId: req.user.id,
      toolMode: body.toolMode,
      headline: body.headline,
      summary: body.summary,
      sections: body.sections,
      nextSteps: body.nextSteps,
      reflectionQuestion: body.reflectionQuestion,
      caution: body.caution,
      generatedAt: body.generatedAt ?? new Date(),
    }).returning();
    res.status(201).json({ insight: row });
  });

  router.delete('/ai/insights/:id', requireAuth, async (req, res) => {
    const id = parseId(req.params.id);
    const deleted = await db.delete(savedAiInsights)
      .where(and(eq(savedAiInsights.id, id), eq(savedAiInsights.userId, req.user.id)))
      .returning({ id: savedAiInsights.id });
    if (deleted.length === 0) throw new HttpError(404, 'Not found');
    res.json({ deleted: true, id });
  });

  return router;
}
