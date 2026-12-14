import React, { useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function PullToRefresh({ onRefresh, children, className = '' }) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const active = useRef(false);

  const onTouchStart = (e) => {
    if (refreshing) return;
    if (window.scrollY <= 0) {
      startY.current = e.touches[0].clientY;
      active.current = true;
    } else {
      active.current = false;
    }
  };

  const onTouchMove = (e) => {
    if (!active.current || refreshing) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy > 0 && window.scrollY <= 0) {
      setPull(Math.min(dy * 0.5, 80));
    } else if (window.scrollY > 0) {
      active.current = false;
      setPull(0);
    }
  };

  const onTouchEnd = async () => {
    if (!active.current) return;
    active.current = false;
    if (pull > 60) {
      setRefreshing(true);
      setPull(40);
      try {
        await onRefresh?.();
      } finally {
        setRefreshing(false);
        setPull(0);
      }
    } else {
      setPull(0);
    }
  };

  return (
    <div
      className={className}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{ touchAction: 'pan-y' }}
    >
      <div
        style={{
          transform: `translateY(${pull}px)`,
          transition: active.current ? 'none' : 'transform 0.2s ease',
        }}
      >
        {(pull > 10 || refreshing) && (
          <div className="flex justify-center" style={{ height: pull }}>
            <Loader2 className={`w-5 h-5 text-terracotta ${refreshing ? 'animate-spin' : ''}`} />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
