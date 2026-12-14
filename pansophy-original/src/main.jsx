import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { loadAppLogo } from '@/utils/appLogo'

// Apply the bundled Personality Prism logo to the in-app brand and browser favicon.
loadAppLogo();

// Every JS chunk App.jsx's lazy() pages resolve to is content-hashed by
// Vite — a newer deploy never overwrites one in place, it just stops
// serving the old filename. A visitor sitting on a stale cached index.html
// (or mid-session, on a page that's since been redeployed) then requests a
// chunk that's gone, which the browser reports as this exact "Failed to
// load module script... MIME type text/html" failure (the server 404s and
// falls through to index.html via _redirects, which isn't valid JS). Vite
// fires 'vite:preloadError' on window for that case — reload once to pick
// up the current index.html (now never cached, see public/_headers)
// instead of leaving the user on a blank page. Guarded against looping if
// the reload fails for an unrelated reason, and re-armed after a
// successful load so a later deploy can still trigger one more reload.
window.addEventListener('vite:preloadError', () => {
  if (sessionStorage.getItem('chunk-reload-attempted')) return;
  sessionStorage.setItem('chunk-reload-attempted', '1');
  window.location.reload();
});
window.addEventListener('load', () => {
  sessionStorage.removeItem('chunk-reload-attempted');
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
