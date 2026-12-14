import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Sparkles, Users, Heart, Lightbulb, ChevronRight } from "lucide-react";

export default function IntroAnimation({ onComplete }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 800),
      setTimeout(() => setStage(2), 2000),
      setTimeout(() => setStage(3), 3200),
      setTimeout(() => onComplete(), 4500)
    ];

    return () => timers.forEach(timer => clearTimeout(timer));
  }, [onComplete]);

  const icons = [
    { Icon: Brain, color: "#C0573B", delay: 0 },
    { Icon: Sparkles, color: "#7F8B6A", delay: 0.15 },
    { Icon: Users, color: "#C9A24B", delay: 0.3 },
    { Icon: Heart, color: "#C0573B", delay: 0.45 },
    { Icon: Lightbulb, color: "#C9A24B", delay: 0.6 }
  ];

  return (
    <motion.div
      className="fixed inset-0 z-[60] bg-terracotta flex items-center justify-center overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-cream rounded-full opacity-20"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight
            }}
            animate={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              scale: [1, 1.5, 1],
              opacity: [0.2, 0.5, 0.2]
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 text-center px-4">
        {/* Stage 1: Icons Animation */}
        <AnimatePresence>
          {stage >= 1 && (
            <motion.div
              className="flex justify-center gap-6 mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              {icons.map(({ Icon, color, delay }, index) => (
                <motion.div
                  key={index}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    delay,
                    type: "spring",
                    stiffness: 200,
                    damping: 15
                  }}
                  className="w-16 h-16 rounded-2xl flex items-center justify-center bg-cream/15"
                >
                  <Icon className="w-8 h-8 text-cream" />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage 2: Text */}
        <AnimatePresence>
          {stage >= 2 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6 }}
            >
              <motion.h1
                className="text-5xl md:text-6xl font-bold text-cream mb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                Discover Yourself
              </motion.h1>
              <motion.p
                className="text-xl text-cream/80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                Your journey to self-understanding begins now
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage 3: Expanding Circle Transition */}
        <AnimatePresence>
          {stage >= 3 && (
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-cream rounded-full"
              initial={{ scale: 0 }}
              animate={{ scale: 200 }}
              transition={{ duration: 1, ease: "easeInOut" }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Skip Button */}
      <motion.button
        onClick={onComplete}
        className="absolute bottom-8 right-8 px-6 py-3 bg-cream/10 hover:bg-cream/20 backdrop-blur-sm text-cream rounded-full font-medium transition-colors flex items-center gap-2 border border-cream/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Skip Intro
        <ChevronRight className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}