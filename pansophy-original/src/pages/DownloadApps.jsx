import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, Laptop, Monitor, ShieldAlert, Smartphone } from 'lucide-react';
import { isMobileApp } from '@/utils/mobileApp';

// Every platform button opens the same place: the newest GitHub Release. The
// release holds the signed-off file names and the SHA-256 checksums, so this
// page never has to guess a version number.
export const RELEASES_URL = 'https://github.com/Shourya-Thoota/personality-prism/releases/latest';

/**
 * True inside the Electron desktop wrapper. desktop/preload.js exposes only
 * `window.pansophyDesktop` ({ isDesktopApp, platform }), so this check is safe
 * to run on the plain web build too.
 */
export function isDesktopApp(targetWindow = typeof window === 'undefined' ? null : window) {
  return targetWindow?.pansophyDesktop?.isDesktopApp === true;
}

/**
 * `wrappedBy` says which wrapper already contains this platform, so its
 * download prompt can be hidden when the page runs inside that wrapper.
 */
export const PLATFORMS = [
  {
    id: 'windows',
    name: 'Windows',
    extension: '.exe',
    icon: Monitor,
    detail: 'Desktop app for Windows 10/11.',
    wrappedBy: 'desktop',
    installedNote: 'You are already using the desktop app.',
  },
  {
    id: 'macos',
    name: 'macOS',
    extension: '.dmg',
    icon: Laptop,
    detail: 'Universal desktop app for Apple Silicon and Intel Macs.',
    wrappedBy: 'desktop',
    installedNote: 'You are already using the desktop app.',
  },
  {
    id: 'android',
    name: 'Android',
    extension: '.apk',
    icon: Smartphone,
    detail: 'Direct Android package (org.personalityprism.app).',
    wrappedBy: 'android',
    installedNote: 'You are already using the Android app.',
  },
];

export default function DownloadApps() {
  React.useEffect(() => {
    document.title = 'Download Apps | Personality Prism';
  }, []);

  const desktop = isDesktopApp();
  const android = isMobileApp();

  const platforms = PLATFORMS.map((platform) => ({
    ...platform,
    alreadyInstalled:
      (platform.wrappedBy === 'desktop' && desktop) ||
      (platform.wrappedBy === 'android' && android),
  }));

  return (
    <div className="min-h-screen bg-cream">
      <section className="relative overflow-hidden px-4 pb-12 pt-16 md:pt-20">
        <div className="pointer-events-none absolute -top-24 right-[-10%] h-[360px] w-[360px] rounded-full bg-terracotta/10 blur-3xl" />
        <div className="relative mx-auto max-w-3xl text-center">
          <Link
            to="/"
            className="mb-8 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-espresso/60 transition-colors hover:text-terracotta"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>

          <p className="mb-3 text-xs font-bold uppercase tracking-[3px] text-terracotta">Download Apps</p>
          <h1 className="font-heading text-4xl font-semibold leading-tight text-espresso sm:text-5xl">
            Personality Prism, on your device.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-espresso/60">
            The same account, tests, and results you use on the web, in a desktop or Android app.
            Every file comes from one place: our public GitHub Release.
          </p>
        </div>
      </section>

      <section className="px-4 pb-16">
        <div className="mx-auto max-w-5xl">
          {(desktop || android) && (
            <p
              role="status"
              className="mx-auto mb-6 max-w-2xl rounded-2xl border border-terracotta/20 bg-terracotta/5 px-5 py-3 text-center text-sm text-espresso/70"
            >
              {desktop
                ? 'You are already using the desktop app, so the desktop downloads are hidden.'
                : 'You are already using the Android app, so the Android download is hidden.'}
            </p>
          )}

          <div className="grid gap-5 md:grid-cols-3">
            {platforms.map(({ id, name, extension, icon: Icon, detail, installedNote, alreadyInstalled }) => (
              <article
                key={id}
                className="flex h-full flex-col rounded-3xl border border-border bg-card p-6 transition-colors hover:border-terracotta/30"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta/10">
                  <Icon className="h-6 w-6 text-terracotta" aria-hidden="true" />
                </div>
                <h2 className="font-heading text-xl font-semibold text-espresso">{name}</h2>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-terracotta">{extension}</p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-espresso/60">{detail}</p>

                {alreadyInstalled ? (
                  <p role="status" className="mt-5 text-sm font-semibold text-espresso/50">
                    {installedNote}
                  </p>
                ) : (
                  <a
                    href={RELEASES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Download Personality Prism for ${name}`}
                    className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-terracotta px-5 text-sm font-bold text-cream transition-colors hover:bg-terracotta/90"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download for {name}
                  </a>
                )}
              </article>
            ))}
          </div>

          <div className="mx-auto mt-8 max-w-5xl rounded-2xl border border-border bg-card p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gold/15">
                <ShieldAlert className="h-5 w-5 text-espresso/70" aria-hidden="true" />
              </span>
              <div className="text-sm leading-relaxed text-espresso/60">
                <p className="font-semibold text-espresso">Desktop installers are unsigned.</p>
                <p className="mt-1">
                  Windows can show a SmartScreen warning and macOS can ask you to allow the app in Privacy &amp;
                  Security. The Android file is a debug package for direct install.
                </p>
                <p className="mt-2">
                  Download files and their SHA-256 checksums from{' '}
                  <a
                    href={RELEASES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-terracotta underline-offset-2 hover:underline"
                  >
                    GitHub Releases
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
