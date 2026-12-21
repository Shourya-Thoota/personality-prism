import React from 'react';

function Sk({ style, className = '' }) {
  return <div className={`skeleton-block ${className}`} style={style} />;
}

export default function HomeSkeleton() {
  return (
    <div style={{ opacity: 1, transition: 'opacity 200ms ease' }}>
      {/* Nav skeleton */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-cream border-b border-border h-11 md:h-12 flex items-center px-6">
        <Sk style={{ width: 80, height: 20 }} />
        <div className="hidden md:flex items-center gap-4 ml-8">
          <Sk style={{ width: 60, height: 16 }} />
          <Sk style={{ width: 60, height: 16 }} />
          <Sk style={{ width: 60, height: 16 }} />
          <Sk style={{ width: 60, height: 16 }} />
        </div>
        <div className="ml-auto flex items-center gap-3">
          <Sk style={{ width: 80, height: 32 }} />
          <Sk style={{ width: 80, height: 32 }} />
        </div>
      </div>

      {/* Hero skeleton */}
      <div className="pt-11 md:pt-12">
        <section className="bg-cream pt-28 pb-10 px-4">
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-5">
            {/* Badge */}
            <Sk style={{ width: 260, height: 28 }} />
            {/* Headline */}
            <Sk style={{ width: '80%', maxWidth: 420, height: 48 }} />
            <Sk style={{ width: '60%', maxWidth: 300, height: 40 }} />
            {/* Subtext */}
            <Sk style={{ width: '70%', maxWidth: 360, height: 20 }} />
            <Sk style={{ width: '50%', maxWidth: 260, height: 20 }} />
            {/* CTAs */}
            <div className="flex gap-3">
              <Sk style={{ width: 140, height: 44 }} />
              <Sk style={{ width: 140, height: 44 }} />
            </div>
          </div>
          {/* Stats bar */}
          <div className="border-t border-b border-border bg-cream/50 mt-10">
            <div className="max-w-3xl mx-auto px-4 py-6 grid grid-cols-2 sm:grid-cols-4 gap-6">
              {[0,1,2,3].map(i => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <Sk style={{ width: 48, height: 36 }} />
                  <Sk style={{ width: 80, height: 14 }} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works skeleton */}
        <section className="py-16 px-4 bg-cream">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col items-center gap-4 mb-10">
              <Sk style={{ width: 200, height: 28 }} />
              <Sk style={{ width: 280, height: 18 }} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[0,1,2,3].map(i => (
                <Sk key={i} style={{ height: 160 }} />
              ))}
            </div>
          </div>
        </section>

        {/* Types preview skeleton */}
        <section className="py-16 px-4 bg-cream/60">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col items-center gap-4 mb-10">
              <Sk style={{ width: 200, height: 28 }} />
              <Sk style={{ width: 240, height: 18 }} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[0,1,2].map(i => (
                <Sk key={i} style={{ height: 120 }} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}