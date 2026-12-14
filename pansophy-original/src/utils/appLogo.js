// The original Personality Prism logo is bundled with the site so a
// hosting-side manifest change cannot replace it or leave the header blank.
const LOGO_URL = '/pansophy-logo.png';

function applyFavicon(href) {
  if (typeof document === 'undefined' || !href) return;
  try {
    let link = /** @type {HTMLLinkElement | null} */ (document.querySelector("link[rel='icon']"));
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    if (link.getAttribute('href') !== href) link.setAttribute('href', href);
  } catch {}
}

export function getAppLogoUrl() {
  return LOGO_URL;
}

export function loadAppLogo() {
  applyFavicon(LOGO_URL);
  return Promise.resolve(LOGO_URL);
}
