import React, { useState, useEffect } from 'react';

export default function Typewriter({
  text,
  speed = 55,
  delay = 0,
  highlight = true,
  className = '',
  onDone = undefined,
}) {
  const [display, setDisplay] = useState('');
  const [started, setStarted] = useState(false);
  const typing = started && display.length < text.length;
  const progress = text.length > 0 ? display.length / text.length : 0;

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplay(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(interval);
        onDone?.();
      }
    }, speed);
    return () => clearInterval(interval);
  }, [started, text, speed, onDone]);

  return (
    <span
      className={className}
      aria-label={text}
      style={highlight ? {
        position: 'relative',
        display: 'inline-block',
        backgroundImage: 'linear-gradient(90deg, rgba(192,87,59,0.18), rgba(192,87,59,0.30))',
        backgroundSize: `${Math.round(progress * 100)}% 100%`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'left center',
        borderRadius: '0.14em',
        transition: 'background-size 0.09s linear',
        paddingBottom: '0.04em',
      } : undefined}
    >
      {display}
      {typing && (
        <span className="inline-block w-[2px] -ml-0.5 animate-pulse" style={{ opacity: 0.6 }}>|</span>
      )}
    </span>
  );
}
