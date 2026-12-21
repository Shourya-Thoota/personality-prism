import React from 'react';

function Sk({ style, className = '' }) {
  return <div className={`skeleton-block ${className}`} style={style} />;
}

export default function TestPageSkeleton() {
  return (
    <div className="min-h-screen bg-cream py-14 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Back link */}
        <Sk style={{ width: 120, height: 16, marginBottom: 40 }} />
        {/* Heading */}
        <div className="mb-12 flex flex-col gap-3">
          <Sk style={{ width: 120, height: 12 }} />
          <Sk style={{ width: 280, height: 48 }} />
          <Sk style={{ width: 360, height: 18 }} />
        </div>
        {/* 8 cards in 4-col grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton-block rounded-2xl p-6 flex flex-col gap-3" style={{ minHeight: 220, background: '#E8DDC9' }}>
              <div className="flex justify-between items-start">
                <div className="skeleton-block rounded-xl" style={{ width: 48, height: 48 }} />
                <div className="skeleton-block rounded-full" style={{ width: 70, height: 24 }} />
              </div>
              <div className="skeleton-block" style={{ width: '70%', height: 22 }} />
              <div className="skeleton-block" style={{ width: '50%', height: 14 }} />
              <div className="skeleton-block" style={{ flex: 1, minHeight: 40 }} />
              <div className="skeleton-block" style={{ width: '80%', height: 14, marginTop: 8 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}