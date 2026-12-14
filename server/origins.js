// Configuration only; never trust Host or Origin request headers as a source.
// APP_ORIGINS is a comma-separated list. Accept spaces and newlines as
// separators too, because a pasted dashboard value often carries them, and
// trim every entry so one stray space cannot drop an origin from the allowlist.
export function getAllowedOrigins(env) {
  const origins = new Set();
  const configured = [
    env.BETTER_AUTH_URL,
    env.PUBLIC_APP_URL,
    ...String(env.APP_ORIGINS || '').split(/[\s,]+/),
  ];
  for (const value of configured) {
    const candidate = value?.trim();
    if (!candidate) continue;
    let url;
    try { url = new URL(candidate); } catch { throw new Error('Invalid configured origin'); }
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
        url.pathname !== '/' || url.search || url.hash || url.hostname.includes('*') ||
        (env.NODE_ENV === 'production' && url.protocol !== 'https:')) {
      throw new Error('Invalid configured origin');
    }
    origins.add(url.origin);
  }
  return [...origins];
}
