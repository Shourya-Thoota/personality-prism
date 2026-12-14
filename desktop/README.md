# Personality Prism desktop app

An Electron shell for the hosted app. It loads
[personalityprism.org](https://personalityprism.org) in a sandboxed window, so a
desktop release always shows the same version as the website.

## What it does

- Loads `https://personalityprism.org` in a window with `contextIsolation: true`,
  `nodeIntegration: false`, and `sandbox: true`.
- Sends every link that leaves the trusted origin — Google and GitHub sign-in,
  Stripe Checkout, support links — to the default browser, so the user sees the
  real browser window.
- Uses the Personality Prism logo from
  `pansophy-original/public/pansophy-logo.png` as the app icon.
- Retries the page once if the first load fails.
- Keeps one window. A second launch focuses the open window.

The preload script exposes only `window.pansophyDesktop` (`isDesktopApp`,
`platform`). It sets no native-wrapper flags, so the web app treats the desktop
build as the normal website and keeps payments available.

## Build locally

```bash
cd desktop
npm ci
npm start        # run the app
npm run dist:win # Windows .exe (NSIS, x64)
npm run dist:mac # macOS .dmg (universal)
```

Output goes to `desktop/release/`. That folder is not tracked.

`electron-builder` reads `build/icon.png`. The `prepare:assets` script copies the
512x512 logo there, so the repository keeps one copy of the image only.

## Build in the cloud

Run the **Build desktop and Android apps** workflow from the Actions tab, or push
a tag that starts with `v`. Download the file from the run page under
"Artifacts".

Installers are unsigned. Windows SmartScreen and macOS Gatekeeper will warn
until a code-signing certificate is added.
