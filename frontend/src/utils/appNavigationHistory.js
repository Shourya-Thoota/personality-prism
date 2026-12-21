/**
 * Tracks whether the SPA has performed at least one in-app route change since
 * this page load. A plain `navigate(-1)` back button silently no-ops when the
 * app was entered directly on a child page (deep link, push notification, or
 * a fresh native-wrapper WebView) because there is no prior entry in the
 * browser history stack to go back to. Callers should fall back to a known
 * safe route in that case instead of calling `navigate(-1)`.
 *
 * `recordNavigation` is called once per route change by NavigationTracker,
 * which is mounted once for the lifetime of the app (outside any per-route
 * layout), so this module-level count survives Layout remounting on every
 * navigation.
 */
let navigationCount = 0;

export function recordNavigation() {
  navigationCount += 1;
}

export function canGoBackInApp() {
  return navigationCount > 0;
}
