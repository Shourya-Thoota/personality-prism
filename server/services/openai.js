import { HttpError } from '../lib/errors.js';

const CHAT_COMPLETIONS_URL = 'https://api.openai.com/v1/chat/completions';
const DEFAULT_MODEL = 'gpt-4o-mini';

// The key stays on the server. Callers get either reply text or a safe error.
export function createOpenAIClient({ env = process.env, fetchImpl = globalThis.fetch, logger = console } = {}) {
  const apiKey = env.OPENAI_API_KEY?.trim();
  const model = env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
  return {
    model,
    configured: Boolean(apiKey),
    async complete({ messages, jsonSchema }) {
      if (!apiKey) throw new HttpError(503, 'AI is currently unavailable.', 'ai_unavailable');
      const body = { model, messages };
      if (jsonSchema) body.response_format = { type: 'json_object' };
      let response;
      try {
        response = await fetchImpl(CHAT_COMPLETIONS_URL, {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(60_000),
        });
      } catch {
        throw new HttpError(503, 'AI is currently unavailable.', 'ai_unavailable');
      }
      if (!response.ok) {
        // Never log the provider body: it can echo the request and account ids.
        logger.error?.('AI provider returned an error status.');
        throw new HttpError(503, 'AI is currently unavailable.', 'ai_unavailable');
      }
      const payload = await response.json().catch(() => null);
      const content = payload?.choices?.[0]?.message?.content;
      if (typeof content !== 'string' || !content.trim()) {
        throw new HttpError(503, 'AI is currently unavailable.', 'ai_unavailable');
      }
      return content.trim();
    },
  };
}
