import React from 'react';

function Sk({ style, className = '' }) {
  return <div className={`skeleton-block ${className}`} style={style} />;
}

export default function TypesPageSkeleton() {
  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <Sk style={{ width: 120, height: 16, marginBottom: 24 }} />
          <Sk style={{ width: 320, height: 40, marginBottom: 12 }} />
          <Sk style={{ width: 480, height: 18 }} />
        </div>
      </div>
      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {[0,1,2,3].map(group => (
          <div key={group}>
            <div className="flex items-center gap-3 mb-6">
              <Sk style={{ width: 40, height: 40 }} />
              <div className="flex flex-col gap-2">
                <Sk style={{ width: 120, height: 20 }} />
                <Sk style={{ width: 200, height: 14 }} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[0,1,2,3].map(i => (
                <Sk key={i} style={{ height: 200 }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}