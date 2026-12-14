import { Resend } from 'resend';

// Never write codes, reset links, addresses, API errors, or message bodies to logs.
export function createEmailSender({ env = process.env, logger = console } = {}) {
  const local = env.NODE_ENV === 'development' || env.NODE_ENV === 'test';
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim();
  if (!apiKey) {
    if (!local) throw new Error('RESEND_API_KEY is required outside development and test');
    return async () => { logger.info?.('Authentication email skipped: Resend is not configured.'); };
  }
  if (!from) throw new Error('EMAIL_FROM is required when Resend is configured');
  const resend = new Resend(apiKey);
  return async ({ to, subject, text }) => {
    // The SDK reports errors in the result as well as by throwing.
    try {
      const { error } = await resend.emails.send({ from, to, subject, text });
      if (error) throw new Error('Email delivery failed');
    } catch {
      // Do not leak provider responses, addresses, or credentials in logs or responses.
      throw new Error('Email delivery failed');
    }
  };
}
