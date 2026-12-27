import { api } from '@/lib/apiClient';
import { journalEntryPayload, mapJournalEntry, mapResult } from '@/lib/apiMappers';
import { FRAMEWORKS } from '@/utils/frameworks';

const CURRENT_FRAMEWORK_IDS = new Set(FRAMEWORKS.map((framework) => framework.id));

export async function listJournalEntries(limit = 100) {
  const data = await api.get('/journal');
  return (data?.entries ?? []).map(mapJournalEntry).slice(0, limit);
}

export async function createJournalEntry(_userId, payload = {}) {
  const data = await api.post('/journal', journalEntryPayload(payload));
  return mapJournalEntry(data?.entry);
}

export async function updateJournalEntry(id, payload = {}) {
  const data = await api.patch(`/journal/${id}`, journalEntryPayload(payload));
  return mapJournalEntry(data?.entry);
}

export async function deleteJournalEntry(id) {
  await api.delete(`/journal/${id}`);
  return true;
}

// Tags a new journal entry with the user's most recently completed current
// framework type. Saved rows from retired assessments are skipped.
export async function fetchLatestPersonalityType(_userId) {
  const data = await api.get('/results');
  const latest = (data?.results ?? [])
    .map(mapResult)
    .find((row) => row && CURRENT_FRAMEWORK_IDS.has(row.framework));
  return latest?.primary_type_name || null;
}
