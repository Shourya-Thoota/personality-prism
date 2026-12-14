import React, { useState, useEffect } from 'react';
import HeroSection from "@/components/home/HeroSection";
import HowItWorks from "@/components/home/HowItWorks";
import FrameworksGrid from "@/components/home/FrameworksGrid";
import WhyPansophy from "@/components/home/WhyPansophy";
import IntroAnimation from "@/components/home/IntroAnimation";
import HomeSkeleton from "@/components/skeletons/HomeSkeleton";
import { AnimatePresence } from "framer-motion";
import { userSession } from "@/utils/userStorage";
import { isMobileApp } from "@/utils/mobileApp";

export default function Home() {
  React.useEffect(() => { document.title = 'Discover Your Personality Type | Personality Prism'; }, []);
  const [showIntro, setShowIntro] = useState(() => {
    // The native app wrapper skips the marketing intro animation; the same
    // layout below is otherwise shared by every viewport, mobile included.
    if (isMobileApp()) return false;
    return userSession.getItem('introShown') !== 'true';
  });
  const [contentReady, setContentReady] = useState(false);

  useEffect(() => {
    // Let React render the full tree, then mark ready
    const t = requestAnimationFrame(() => setContentReady(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const handleIntroComplete = () => {
    setShowIntro(false);
    userSession.setItem('introShown', 'true');
  };

  if (!contentReady) return <HomeSkeleton />;

  return (
    <>
      <AnimatePresence>
        {showIntro && <IntroAnimation onComplete={handleIntroComplete} />}
      </AnimatePresence>

      <div className="min-h-screen bg-cream">
        <HeroSection />
        <HowItWorks />
        <FrameworksGrid />
        <WhyPansophy />
      </div>
    </>
  );
}
