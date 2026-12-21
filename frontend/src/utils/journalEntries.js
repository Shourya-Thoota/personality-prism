import { api } from '@/lib/apiClient';
import { mapJournalEntry, mapResult } from '@/lib/apiMappers';
import { journalEntryPayload } from '@/lib/apiMappers';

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

// Tags a new journal entry with the user's most recently completed type.
export async function fetchLatestPersonalityType(_userId) {
  const data = await api.get('/results');
  const first = mapResult(data?.results?.[0]);
  return first?.primary_type_name || null;
}
