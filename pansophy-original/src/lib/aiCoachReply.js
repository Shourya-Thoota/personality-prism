import { api } from '@/lib/apiClient';

// Server-side coach turn. The reply endpoint also enforces the All-Access
// entitlement and the shared hourly/daily limit.
/** @returns {Promise<{reply?: string}>} */
export async function callAiCoachReply(payload = {}) {
  const messages = (Array.isArray(payload.messages) ? payload.messages : [])
    .filter((message) => message && (message.role === 'user' || message.role === 'assistant'))
    .map((message) => ({ role: message.role, content: String(message.content ?? '') }))
    .filter((message) => message.content.trim().length > 0);

  const data = await api.post('/ai/coach', {
    messages,
    contextText: payload.contextText || '',
    memoryText: payload.memoryText || '',
    ...(payload.preferences ? { preferences: payload.preferences } : {}),
  });
  return /** @type {{reply?: string}} */ ({ reply: data?.reply });
}
