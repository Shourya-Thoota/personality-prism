import { api } from '@/lib/apiClient';

// Saved types live in user_profiles.saved_types and are only writable through
// PUT /api/profile/types, which sanitizes the list on the server.
export async function readSavedTypesFirebase() {
  const data = await api.get('/me');
  const saved = data?.profile?.savedTypes;
  return Array.isArray(saved) ? saved : [];
}

/** @returns {Promise<{saved_types?: Array<{id: number, system: string, value: string}>}>} */
export async function saveTypesFirebase(payload = {}) {
  const body = {
    saved_types: payload.saved_types ?? payload.savedTypes ?? [],
    ...(payload.merge_system || payload.mergeSystem
      ? { merge_system: payload.merge_system ?? payload.mergeSystem }
      : {}),
  };
  const data = await api.put('/profile/types', body);
  return /** @type {{saved_types?: Array<{id: number, system: string, value: string}>}} */ ({
    saved_types: data?.savedTypes ?? [],
  });
}
