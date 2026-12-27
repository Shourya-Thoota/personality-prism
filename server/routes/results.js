import { Router } from 'express';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { frameworkResults } from '../db/schema.js';
import { HttpError } from '../lib/errors.js';
import { currentFrameworkSchema, frameworkSchema, isRetiredFramework, parse, parseId, optionalText } from '../lib/validation.js';

const createSchema = z.object({
  framework: currentFrameworkSchema,
  scores: z.record(z.union([z.number(), z.string(), z.null()])).default({}),
  percentages: z.record(z.union([z.number(), z.string(), z.null()])).default({}),
  dimensionNames: z.record(z.string()).default({}),
  primaryTypeId: optionalText(80),
  primaryTypeName: optionalText(80),
  secondaryTypeId: optionalText(80),
  secondaryTypeName: optionalText(80),
  blended: z.boolean().default(false),
  confidence: optionalText(40),
  assessmentVersion: z.string().trim().min(1).max(40).default('1.0.0'),
  mood: optionalText(40),
  completedAt: z.coerce.date().optional(),
});

export function createResultsRoutes({ db, requireAuth }) {
  const router = Router();

  router.get('/results', requireAuth, async (req, res) => {
    const framework = req.query.framework;
    if (framework !== undefined) parse(frameworkSchema, framework);
    const where = framework
      ? and(eq(frameworkResults.userId, req.user.id), eq(frameworkResults.framework, framework))
      : eq(frameworkResults.userId, req.user.id);
    const rows = await db.select().from(frameworkResults)
      .where(where)
      .orderBy(desc(frameworkResults.completedAt), desc(frameworkResults.id));
    res.json({ results: rows });
  });

  router.post('/results', requireAuth, async (req, res) => {
    const requestedFramework = req.body && typeof req.body === 'object' ? req.body.framework : undefined;
    if (isRetiredFramework(requestedFramework)) {
      throw new HttpError(410, 'This assessment has been retired. New results cannot be saved.', 'assessment_retired');
    }
    const body = parse(createSchema, req.body);
    const [row] = await db.insert(frameworkResults).values({
      userId: req.user.id,
      framework: body.framework,
      scores: body.scores,
      percentages: body.percentages,
      dimensionNames: body.dimensionNames,
      primaryTypeId: body.primaryTypeId,
      primaryTypeName: body.primaryTypeName,
      secondaryTypeId: body.secondaryTypeId,
      secondaryTypeName: body.secondaryTypeName,
      blended: body.blended,
      confidence: body.confidence,
      assessmentVersion: body.assessmentVersion,
      mood: body.mood,
      completedAt: body.completedAt ?? new Date(),
    }).returning();
    res.status(201).json({ result: row });
  });

  router.get('/results/:id', requireAuth, async (req, res) => {
    const id = parseId(req.params.id);
    const [row] = await db.select().from(frameworkResults)
      .where(and(eq(frameworkResults.id, id), eq(frameworkResults.userId, req.user.id)));
    if (!row) throw new HttpError(404, 'Not found');
    res.json({ result: row });
  });

  router.delete('/results/:id', requireAuth, async (req, res) => {
    const id = parseId(req.params.id);
    const deleted = await db.delete(frameworkResults)
      .where(and(eq(frameworkResults.id, id), eq(frameworkResults.userId, req.user.id)))
      .returning({ id: frameworkResults.id });
    if (deleted.length === 0) throw new HttpError(404, 'Not found');
    res.json({ deleted: true, id });
  });

  return router;
}
