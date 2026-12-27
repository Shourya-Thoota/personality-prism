import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { user } from '../db/schema.js';
import { loadAccess } from '../lib/access.js';
import { HttpError } from '../lib/errors.js';
import { parse } from '../lib/validation.js';

// No volume or object storage is available, so avatars are stored directly on
// user.image as a data URL. 250 KB decoded keeps rows small; the 350,000 char
// ceiling is base64's ~4/3 blow-up of that plus the data: URL prefix, checked
// before decoding so an oversized payload never reaches Buffer.from.
const MAX_AVATAR_DATA_URL_LENGTH = 350_000;
const MAX_AVATAR_DECODED_BYTES = 250_000;
const AVATAR_DATA_URL_PATTERN = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/;

const avatarBodySchema = z.object({
  avatar: z.string().trim().min(1).max(MAX_AVATAR_DATA_URL_LENGTH),
});

function currentUser(user) {
  return {
    id: user.id,
    name: user.name ?? null,
    email: user.email ?? null,
    emailVerified: Boolean(user.emailVerified),
    image: user.image ?? null,
    twoFactorEnabled: Boolean(user.twoFactorEnabled),
    createdAt: user.createdAt ?? null,
  };
}

export function createProfileRoutes({ db, env, requireAuth }) {
  const router = Router();

  // Current account, profile, and access rights. All flags are computed here,
  // never accepted from the client.
  router.get('/me', requireAuth, async (req, res) => {
    const { profile, access } = await loadAccess(db, req.user, { env });
    res.json({
      user: currentUser(req.user),
      profile: {
        savedTypes: Array.isArray(profile.savedTypes) ? profile.savedTypes : [],
        welcomeEmailSent: Boolean(profile.welcomeEmailSent),
        hasPaid: Boolean(profile.hasPaid),
        hasTestsLifetime: Boolean(profile.hasTestsLifetime),
        subscriptionStatus: profile.subscriptionStatus,
        subscriptionEndDate: profile.subscriptionEndDate,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      },
      access,
    });
  });

  // Saved profile types belonged only to the retired assessments. Old values
  // stay untouched in user_profiles.saved_types and in the account export, but
  // no new value can be written.
  router.put('/profile/types', requireAuth, async (_req, _res) => {
    throw new HttpError(410, 'Saved profile types belong to retired assessments and can no longer be changed.', 'assessment_retired');
  });

  // Stores a resized, client-compressed avatar as a data URL. Google sign-in
  // only ever writes user.image at account creation (no overrideUserInfoOnSignIn
  // configured), so a custom upload here survives later logins.
  router.post('/profile/avatar', requireAuth, async (req, res) => {
    const { avatar } = parse(avatarBodySchema, req.body);
    const match = AVATAR_DATA_URL_PATTERN.exec(avatar);
    if (!match) {
      throw new HttpError(400, 'Avatar must be a PNG, JPEG, or WebP image data URL', 'invalid_avatar');
    }
    if (Buffer.from(match[2], 'base64').length > MAX_AVATAR_DECODED_BYTES) {
      throw new HttpError(400, 'Avatar image is too large', 'avatar_too_large');
    }

    const [updated] = await db.update(user)
      .set({ image: avatar, updatedAt: new Date() })
      .where(eq(user.id, req.user.id))
      .returning();
    if (!updated) throw new HttpError(404, 'Account not found');
    res.json({ image: updated.image });
  });

  router.delete('/profile/avatar', requireAuth, async (req, res) => {
    const [updated] = await db.update(user)
      .set({ image: null, updatedAt: new Date() })
      .where(eq(user.id, req.user.id))
      .returning();
    if (!updated) throw new HttpError(404, 'Account not found');
    res.json({ image: null });
  });

  return router;
}
