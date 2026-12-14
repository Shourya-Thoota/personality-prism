'use strict';

// Minimal, read-only bridge. The renderer keeps running inside the browser
// sandbox: no Node.js, no file system, no IPC channels. The desktop app is a
// plain shell around the hosted site, so nothing here can change app state.
// Note: no native banner flags are exposed, so mobileApp.js keeps treating the
// desktop build as the normal website (Payments stay available in-browser).

const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('pansophyDesktop', {
  isDesktopApp: true,
  platform: process.platform,
});
