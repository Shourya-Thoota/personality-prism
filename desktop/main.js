'use strict';

// Electron shell for the Personality Prism web app.
//
// The window loads the hosted app at https://personalityprism.org, so the
// desktop build always runs the same release as the website. The renderer is
// fully sandboxed (contextIsolation on, nodeIntegration off, sandbox on) and
// every link that leaves the trusted origin — Google/GitHub sign-in, Stripe
// Checkout, support links — is handed to the user's default browser instead of
// opening inside the app.

const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow, Menu, shell } = require('electron');

const APP_URL = 'https://personalityprism.org';
const TRUSTED_ORIGINS = new Set(['https://personalityprism.org', 'https://www.personalityprism.org']);
const SOURCE_URL = 'https://github.com/Shourya-Thoota/personality-prism';

let mainWindow = null;
let retriedLoad = false;

function parseUrl(rawUrl) {
  try {
    return new URL(String(rawUrl));
  } catch {
    return null;
  }
}

function isTrustedUrl(rawUrl) {
  const url = parseUrl(rawUrl);
  return Boolean(url && url.protocol === 'https:' && TRUSTED_ORIGINS.has(url.origin));
}

function isExternalHttpUrl(rawUrl) {
  const url = parseUrl(rawUrl);
  return Boolean(url && (url.protocol === 'https:' || url.protocol === 'http:'));
}

function openInBrowser(rawUrl) {
  if (!isExternalHttpUrl(rawUrl)) return;
  shell.openExternal(rawUrl).catch(() => {});
}

function resolveWindowIcon() {
  const iconPath = app.isPackaged
    ? path.join(process.resourcesPath, 'icon.png')
    : path.join(__dirname, 'build', 'icon.png');

  return fs.existsSync(iconPath) ? iconPath : undefined;
}

function guardNavigation(webContents) {
  // OAuth providers and Stripe render on their own origins. Keep them out of
  // the app window so the user sees the real browser chrome (and its password
  // manager) and the app window always stays on personalityprism.org.
  webContents.setWindowOpenHandler(({ url }) => {
    openInBrowser(url);
    return { action: 'deny' };
  });

  const redirectGuard = (event, url) => {
    if (isTrustedUrl(url)) return;
    event.preventDefault();
    openInBrowser(url);
  };

  webContents.on('will-navigate', redirectGuard);
  webContents.on('will-redirect', redirectGuard);
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 880,
    minWidth: 960,
    minHeight: 640,
    title: 'Personality Prism',
    backgroundColor: '#FAF7F1',
    icon: resolveWindowIcon(),
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: true,
    },
  });

  guardNavigation(window.webContents);

  window.once('ready-to-show', () => window.show());

  // A dropped connection or a slow first paint must not leave an empty window.
  window.webContents.on('did-fail-load', (_event, errorCode, errorDescription, _validatedUrl, isMainFrame) => {
    if (!isMainFrame || errorCode === -3 || retriedLoad) return;
    retriedLoad = true;
    console.warn(`[personality-prism] load failed (${errorCode} ${errorDescription}); retrying once`);
    setTimeout(() => {
      if (!window.isDestroyed()) window.loadURL(APP_URL);
    }, 3000);
  });

  window.loadURL(APP_URL).then(() => {
    retriedLoad = false;
  }).catch(() => {
    // did-fail-load already scheduled the retry.
  });

  return window;
}

function buildMenu() {
  const isMac = process.platform === 'darwin';

  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    { role: 'editMenu' },
    { role: 'viewMenu' },
    { role: 'windowMenu' },
    {
      role: 'help',
      submenu: [
        { label: 'Personality Prism website', click: () => openInBrowser(APP_URL) },
        { label: 'Source code (AGPL-3.0)', click: () => openInBrowser(SOURCE_URL) },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.setName('Personality Prism');

  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    app.setAppUserModelId('org.personalityprism.desktop');
    buildMenu();
    mainWindow = createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) mainWindow = createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
