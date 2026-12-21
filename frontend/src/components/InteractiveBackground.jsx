import React, { useEffect, useRef } from 'react';

export default function InteractiveBackground() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const targetMouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = Math.max(document.body.scrollHeight, window.innerHeight);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(document.body);
    window.addEventListener('resize', resize);

    const onMouseMove = (e) => {
      targetMouseRef.current = {
        x: e.clientX / window.innerWidth,
        y: (e.clientY + window.scrollY) / document.body.scrollHeight,
      };
    };
    window.addEventListener('mousemove', onMouseMove);

    let t = 0;

    const draw = () => {
      t += 0.003;

      mouseRef.current.x += (targetMouseRef.current.x - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (targetMouseRef.current.y - mouseRef.current.y) * 0.05;

      const W = canvas.width;
      const H = canvas.height;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      ctx.fillStyle = '#faf9ff';
      ctx.fillRect(0, 0, W, H);

      const blobs = [
        { cx: 0.15 + Math.sin(t * 0.7) * 0.12 + mx * 0.08, cy: 0.18 + Math.cos(t * 0.5) * 0.08 + my * 0.06, r: 0.46, color: [139, 92, 246], alpha: 0.28 },
        { cx: 0.78 + Math.cos(t * 0.6) * 0.1 - mx * 0.06, cy: 0.65 + Math.sin(t * 0.8) * 0.1 - my * 0.04, r: 0.42, color: [167, 139, 250], alpha: 0.22 },
        { cx: 0.5 + Math.sin(t * 0.4 + 1) * 0.18 + (mx - 0.5) * 0.12, cy: 0.42 + Math.cos(t * 0.55 + 2) * 0.12 + (my - 0.5) * 0.1, r: 0.38, color: [99, 102, 241], alpha: 0.18 },
        { cx: 0.82 + Math.sin(t * 0.9 + 3) * 0.08 - mx * 0.05, cy: 0.12 + Math.cos(t * 0.65) * 0.08 + my * 0.04, r: 0.3, color: [196, 181, 253], alpha: 0.2 },
        { cx: 0.12 + Math.cos(t * 0.5 + 2) * 0.08 + mx * 0.04, cy: 0.75 + Math.sin(t * 0.7 + 1) * 0.09 - my * 0.04, r: 0.32, color: [109, 40, 217], alpha: 0.16 },
      ];

      for (const b of blobs) {
        const bx = b.cx * W;
        const by = b.cy * H;
        const br = b.r * W;
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        g.addColorStop(0, `rgba(${b.color[0]}, ${b.color[1]}, ${b.color[2]}, ${b.alpha})`);
        g.addColorStop(1, `rgba(${b.color[0]}, ${b.color[1]}, ${b.color[2]}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', resize);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}