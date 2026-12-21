/**
 * Fail-closed adapter for dormant legacy components.
 *
 * Live AI features must call the authenticated server endpoints under /api/ai.
 * Keeping this adapter lets old, currently unreachable components compile
 * without ever invoking a paid browser-side integration if they are imported.
 * @param {unknown} _options
 * @returns {Promise<any>}
 */
export async function invokeLegacyAIUnavailable(_options = undefined) {
  throw new Error('This legacy AI surface is disabled. Use an authenticated backend feature.');
}
