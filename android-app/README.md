# Personality Prism Android app

A Capacitor wrapper around the Personality Prism web app.

| Setting | Value |
| --- | --- |
| App ID | `org.personalityprism.app` |
| App name | `Personality Prism` |
| Web assets | `android-app/www` (built with `VITE_GOOGLE_PLAY_BUILD=true`) |
| Scheme | `https://localhost` (Android scheme `https`) |

## How it works

`npm run prepare:web` builds the web app with `VITE_GOOGLE_PLAY_BUILD=true` and
copies the output into `www/`. `npm run prepare:android` does that, creates the
native `android/` project on the first run, and then syncs the assets.

The build flag matters. `src/utils/mobileApp.js` reads
`VITE_GOOGLE_PLAY_BUILD` and treats the app as a native wrapper from the first
line of JavaScript. Capacitor's bridge (`window.Capacitor`) is a second signal.
When either one is true, `MobileAppNotice` replaces every purchase surface, so a
store build never sends a user to a web checkout from inside the app. The
desktop build does not set these signals.

## Build locally

You need Node.js 24, Java 21, and the Android SDK.

```bash
cd android-app
npm ci
npm run prepare:android
cd android
./gradlew assembleDebug
```

The APK is written to
`android/app/build/outputs/apk/debug/app-debug.apk`. Debug builds are signed with
the standard debug key, not a release key.

## Build in the cloud

Run the **Build desktop and Android apps** workflow from the Actions tab, or push
a tag that starts with `v`. The Android job uses Java 21 on `ubuntu-latest` and
uploads `personality-prism-android-debug`.

## Not tracked

`www/`, `android/`, and `node_modules/` are generated. They are listed in the
root `.gitignore`.

## Before a store release

A signed `.aab` and Google Play Billing are not part of this wrapper. See
`pansophy-original/GOOGLE_PLAY_RELEASE_CHECKLIST.md` for the remaining steps.
