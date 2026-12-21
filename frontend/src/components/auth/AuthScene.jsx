import React from "react";
import { motion } from "framer-motion";

// Living background for auth pages: drifting brand-color blobs + floating sparkle dots.
// Colors are inline rgba so they work regardless of Tailwind alpha support.
const BLOBS = [
  { size: 420, x: "-12%", y: "-18%", color: "rgba(192, 87, 59, 0.28)", delay: 0, dur: 16 },
  { size: 340, x: "72%", y: "-8%", color: "rgba(201, 162, 75, 0.30)", delay: 1.4, dur: 19 },
  { size: 300, x: "62%", y: "68%", color: "rgba(127, 139, 106, 0.30)", delay: 0.8, dur: 17 },
  { size: 240, x: "-6%", y: "62%", color: "rgba(192, 87, 59, 0.22)", delay: 2.2, dur: 15 },
];

const DOTS = [
  { left: "18%", top: "22%", size: 10, color: "rgba(201, 162, 75, 0.7)", delay: 0, dur: 7 },
  { left: "84%", top: "30%", size: 7, color: "rgba(192, 87, 59, 0.6)", delay: 1.2, dur: 9 },
  { left: "30%", top: "78%", size: 12, color: "rgba(127, 139, 106, 0.65)", delay: 0.6, dur: 8 },
  { left: "76%", top: "74%", size: 8, color: "rgba(201, 162, 75, 0.7)", delay: 2.0, dur: 6.5 },
  { left: "12%", top: "52%", size: 6, color: "rgba(192, 87, 59, 0.55)", delay: 1.8, dur: 10 },
  { left: "90%", top: "56%", size: 9, color: "rgba(127, 139, 106, 0.6)", delay: 0.3, dur: 7.5 },
];

export default function AuthScene() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Grain-free brand gradient base */}
      <div className="absolute inset-0 bg-cream" />

      {/* Drifting blobs */}
      {BLOBS.map((b, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-3xl"
          style={{
            width: b.size,
            height: b.size,
            left: b.x,
            top: b.y,
            backgroundColor: b.color,
          }}
          animate={{
            x: [0, 24, -18, 0],
            y: [0, -26, 18, 0],
            scale: [1, 1.08, 0.96, 1],
          }}
          transition={{
            duration: b.dur,
            delay: b.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Floating sparkle dots */}
      {DOTS.map((d, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{
            left: d.left,
            top: d.top,
            width: d.size,
            height: d.size,
            backgroundColor: d.color,
          }}
          animate={{
            y: [0, -14, 0],
            opacity: [0.4, 1, 0.4],
            scale: [0.9, 1.15, 0.9],
          }}
          transition={{
            duration: d.dur,
            delay: d.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Soft vignette to keep text legible */}
      <div className="absolute inset-0 bg-gradient-to-b from-cream/0 via-cream/0 to-cream/40" />
    </div>
  );
}