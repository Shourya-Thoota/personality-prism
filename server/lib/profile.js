import { eq } from 'drizzle-orm';
import { userProfiles } from '../db/schema.js';

// Every signed-in account has exactly one profile row. Create it on first use so
// ownership checks and profile reads never depend on a client-side write.
export function ensureProfile(client, user) {
  return ensureProfileRow(client, user.id, user.email);
}

export async function ensureProfileRow(client, userId, email = null) {
  await client.insert(userProfiles)
    .values({ userId, email: email ?? null })
    .onConflictDoNothing();
  const [profile] = await client.select().from(userProfiles).where(eq(userProfiles.userId, userId));
  return profile;
}
