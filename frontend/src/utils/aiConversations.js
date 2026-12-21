import { api } from '@/lib/apiClient';
import { mapConversation } from '@/lib/apiMappers';

// Owner-scoped AI Coach conversation storage behind /api/ai/conversations.
export async function listMyConversations(limit = 50) {
  const data = await api.get('/ai/conversations');
  return (data?.conversations ?? []).map(mapConversation).slice(0, limit);
}

export async function createConversation(_userId, payload = {}) {
  const data = await api.post('/ai/conversations', {
    conversationId: payload.conversationId ?? payload.conversation_id,
    weekKey: payload.weekKey ?? payload.week_key ?? null,
    framework: payload.framework || null,
    profileLabel: payload.profileLabel ?? payload.profile_label ?? null,
    title: payload.title ?? null,
    messages: Array.isArray(payload.messages) ? payload.messages : [],
  });
  return mapConversation(data?.conversation);
}

export async function updateConversation(id, payload = {}) {
  const data = await api.patch(`/ai/conversations/${id}`, {
    ...(payload.messages !== undefined ? { messages: payload.messages } : {}),
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.weekKey !== undefined || payload.week_key !== undefined
      ? { weekKey: payload.weekKey ?? payload.week_key }
      : {}),
    ...(payload.framework !== undefined ? { framework: payload.framework } : {}),
    ...(payload.profileLabel !== undefined || payload.profile_label !== undefined
      ? { profileLabel: payload.profileLabel ?? payload.profile_label }
      : {}),
  });
  return mapConversation(data?.conversation);
}

export async function deleteConversation(id) {
  await api.delete(`/ai/conversations/${id}`);
  return true;
}
