import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import PansophyLogo from '@/components/PansophyLogo';

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('Personality Prism could not render the current page', error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="flex min-h-screen items-center justify-center bg-cream p-4">
        <section className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-xl" aria-labelledby="app-error-title">
          <PansophyLogo size={52} className="mx-auto" />
          <AlertTriangle className="mx-auto mt-5 h-7 w-7 text-terracotta" aria-hidden="true" />
          <h1 id="app-error-title" className="mt-3 font-heading text-2xl font-semibold text-espresso">This page could not load</h1>
          <p className="mt-2 text-sm leading-relaxed text-espresso/65">
            Your payment and saved account data were not changed. Reload the app, and contact support if the problem continues.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mx-auto mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-terracotta px-6 text-sm font-bold text-cream hover:bg-terracotta/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Reload app
          </button>
          <a href="mailto:support@pansophy.com" className="mt-4 inline-flex min-h-11 items-center text-base font-semibold text-espresso/75 underline md:block md:min-h-0 md:text-sm md:text-terracotta">support@pansophy.com</a>
        </section>
      </main>
    );
  }
}
