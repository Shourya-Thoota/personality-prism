import React from 'react';

function Sk({ style, className = '' }) {
  return <div className={`skeleton-block ${className}`} style={style} />;
}

function SectionSkeleton() {
  return (
    <div className="bg-card border border-border rounded-3xl p-6 flex flex-col gap-3">
      <div className="flex items-center gap-3 mb-2">
        <Sk style={{ width: 36, height: 36 }} />
        <Sk style={{ width: 180, height: 20 }} />
      </div>
      <Sk style={{ height: 16 }} />
      <Sk style={{ height: 16, width: '90%' }} />
      <Sk style={{ height: 16, width: '70%' }} />
    </div>
  );
}

export default function ReportSkeleton() {
  return (
    <div className="min-h-screen bg-cream pb-16">
      {/* Header bar */}
      <div className="bg-cream/90 border-b border-border px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Sk style={{ width: 80, height: 16 }} />
          <Sk style={{ width: 160, height: 20 }} />
          <Sk style={{ width: 80, height: 16 }} />
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 pt-8 flex flex-col gap-4">
        {/* Summary card */}
        <Sk style={{ height: 160 }} />
        {/* Action bar */}
        <div className="flex gap-3">
          <Sk style={{ flex: 1, height: 40 }} />
          <Sk style={{ flex: 1, height: 40 }} />
        </div>
        {/* Hero card */}
        <Sk style={{ height: 140 }} />
        {/* Sections */}
        {[0,1,2,3,4].map(i => <SectionSkeleton key={i} />)}
      </div>
    </div>
  );
}