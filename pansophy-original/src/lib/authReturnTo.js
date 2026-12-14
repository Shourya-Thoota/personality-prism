// Shared by the auth pages (Login, Register, and any page that resumes a flow
// after sign-in, e.g. the MCP OAuth consent page). Keep the redirect
// validation in one place — it is security-sensitive and easy to drift.

// Bootstrap params that app-params.js persists into localStorage before the
// SDK initializes. A crafted returnTo carrying one of these would otherwise
// repoint the freshly issued session at an attacker's backend
// (app_base_url/app_id/functions_version) or overwrite the access_token.
// Normal app-flow params (e.g. the OAuth consent ctx) are kept through.
const STRIP_PARAMS = [
  "access_token",
  "clear_access_token",
  "app_id",
  "app_base_url",
  "functions_version",
  "from_url",
];

// Resolve ?returnTo= to a safe same-origin path, else "/".
//
// The same-origin check alone is not enough: a value like /.//evil.com or
// /\evil.com parses same-origin but normalizes to a protocol-relative
// //evil.com when assigned to location.href — an open redirect. So require the
// resolved path to be exactly one leading slash (no "//" prefix, no backslash).
// Stripped of modality above so it can be exercised directly by unit tests
// without a browser window — safeReturnTo() just injects window.location.
export function resolveReturnTo(rawSearch, origin) {
  const raw = new URLSearchParams(rawSearch).get("returnTo");
  if (!raw) return "/";
  try {
    const url = new URL(raw, origin);
    if (url.origin !== origin) return "/";
    for (const p of STRIP_PARAMS) url.searchParams.delete(p);
    const path = url.pathname + url.search;
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return "/";
    return path;
  } catch {
    return "/";
  }
}

// Resolve ?returnTo= from the current browser URL against the current origin.
export function safeReturnTo() {
  return resolveReturnTo(window.location.search, window.location.origin);
}

// Navigate to this app's /login page, carrying a same-origin returnTo path so
// Login.jsx's safeReturnTo() can send the user back after signing in. Callers
// that already have a specific post-login destination in mind (e.g. a
// checkout-return relay URL) can pass it as `path`; everyone else defaults to
// the current location. The hosted login page of the old platform is gone, so
// this is the only sign-in entry point.
export function navigateToAppLogin(path) {
  const returnTo = path || (window.location.pathname + window.location.search);
  window.location.href = `/login?returnTo=${encodeURIComponent(returnTo)}`;
}