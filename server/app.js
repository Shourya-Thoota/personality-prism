import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { toNodeHandler } from 'better-auth/node';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTurnstileMiddleware } from './middleware/turnstile.js';
import { createRequireAuth } from './middleware/require-auth.js';
import { createApiRoutes } from './routes/index.js';
import { toErrorResponse } from './lib/errors.js';
import { getAllowedOrigins } from './origins.js';

const distDirectory = fileURLToPath(new URL('../build/', import.meta.url));

export function createApp({
  auth, db, pool, checkDatabaseReady, env = process.env, fetchImpl,
  buildDirectory = distDirectory, requireAuth, openai, stripe, logger = console,
} = {}) {
  if (!auth || !db || !pool || typeof checkDatabaseReady !== 'function') {
    throw new Error('Auth, database, pool and readiness check are required');
  }
  const app = express();
  const origins = new Set(getAllowedOrigins(env));
  app.disable('x-powered-by');
  // Railway ends TLS at its edge and forwards one proxy hop to this process.
  // Trust that single hop so request protocol and client address are correct.
  app.set('trust proxy', 1);
  // Vite uses inline styles; keep Helmet's other security headers without
  // imposing an incompatible default content-security policy on the app.
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors({
    origin(origin, callback) {
      callback(null, Boolean(origin && origins.has(origin)));
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  }));

  app.get('/api/health', async (_req, res) => {
    try {
      const ready = await checkDatabaseReady(pool);
      if (ready === false) throw new Error('Database is not ready');
      res.status(200).json({ status: 'ok', database: 'connected' });
    } catch {
      res.status(503).json({ status: 'unavailable', database: 'unavailable' });
    }
  });

  // Better Auth consumes the original request stream. Keep this before any
  // JSON parser and preserve the complete /api/auth path for its handler.
  app.use('/api/auth', createTurnstileMiddleware({ env, fetchImpl }));
  app.all(/^\/api\/auth(?:\/.*)?$/, toNodeHandler(auth));

  // Stripe signs the exact bytes it sends, so this path must keep the raw body.
  // body-parser marks the request as parsed, so the JSON parser below skips it.
  app.use('/api/billing/webhook', express.raw({ type: 'application/json', limit: '1mb' }));
  app.use('/api', express.json({ limit: '1mb' }));
  app.use('/api', createApiRoutes({
    db,
    env,
    requireAuth: requireAuth ?? createRequireAuth(auth),
    openai,
    stripe,
    logger,
  }));
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  // Deployment metadata and hidden files are not application assets.
  app.use((req, res, next) => {
    if (req.path.split('/').some((part) => part.startsWith('.') || part.startsWith('_'))) {
      return res.status(404).json({ error: 'Not found' });
    }
    return next();
  });
  app.use(express.static(buildDirectory, {
    dotfiles: 'deny',
    index: false,
    fallthrough: true,
    setHeaders(res, path) {
      if (path.startsWith(resolve(buildDirectory, 'assets') + '/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  }));
  app.use((req, res, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') ||
        !req.get('accept')?.toLowerCase().includes('text/html') ||
        extname(req.path) || req.path.split('/').some((part) => part.startsWith('.'))) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(resolve(buildDirectory, 'index.html'), (error) => {
      if (error && !res.headersSent) next();
    });
  });
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  // Do not echo unexpected errors or request details: auth and database errors
  // may contain secrets or personal data.
  app.use((error, _req, res, _next) => {
    if (res.headersSent) return;
    const { status, body } = toErrorResponse(error);
    if (status >= 500) logger.error?.('Request failed:', error?.name ?? 'Error');
    res.status(status).json(body);
  });
  return app;
}
