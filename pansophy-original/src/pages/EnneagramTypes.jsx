import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { Star } from 'lucide-react';
import TypesPageLayout, { TypeCard } from '@/components/types/TypesPageLayout';

const enneagramTypes = {
  1: { name: "The Reformer",     color: "#ef4444", center: "Instinctive", tagline: "Principled, purposeful, self-controlled, and perfectionistic." },
  2: { name: "The Helper",       color: "#ec4899", center: "Feeling",     tagline: "Generous, demonstrative, people-pleasing, and possessive." },
  3: { name: "The Achiever",     color: "#f59e0b", center: "Feeling",     tagline: "Adaptable, excelling, driven, and image-conscious." },
  4: { name: "The Individualist",color: "#C0573B", center: "Feeling",     tagline: "Expressive, dramatic, self-absorbed, and temperamental." },
  5: { name: "The Investigator", color: "#3b82f6", center: "Thinking",    tagline: "Perceptive, innovative, secretive, and isolated." },
  6: { name: "The Loyalist",     color: "#14b8a6", center: "Thinking",    tagline: "Engaging, responsible, anxious, and suspicious." },
  7: { name: "The Enthusiast",   color: "#f97316", center: "Thinking",    tagline: "Spontaneous, versatile, acquisitive, and scattered." },
  8: { name: "The Challenger",   color: "#6b7280", center: "Instinctive", tagline: "Self-confident, decisive, willful, and confrontational." },
  9: { name: "The Peacemaker",   color: "#22c55e", center: "Instinctive", tagline: "Receptive, reassuring, complacent, and resigned." },
};

const centers = {
  Instinctive: { color: "#ef4444", types: [1, 8, 9] },
  Feeling:     { color: "#ec4899", types: [2, 3, 4] },
  Thinking:    { color: "#3b82f6", types: [5, 6, 7] },
};

export default function EnneagramTypes() {
  React.useEffect(() => { document.title = 'Enneagram Types | Personality Prism'; }, []);
  const [activeCenter, setActiveCenter] = useState('all');

  const displayTypes = activeCenter === 'all'
    ? Object.keys(enneagramTypes).map(Number)
    : centers[activeCenter].types;

  const filterBar = (
    <>
      {[{ key: 'all', label: 'All Types', color: '#d97706' }, ...Object.entries(centers).map(([k, c]) => ({ key: k, label: k + ' Center', color: c.color }))].map(({ key, label, color }) => (
        <button key={key} onClick={() => setActiveCenter(key)}
          className="px-4 py-1.5 rounded-full text-xs font-bold transition-all border"
          style={activeCenter === key ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' } : { color: '#7a6d62', background: 'transparent', borderColor: '#E0D6C7' }}>
          {label}
        </button>
      ))}
    </>
  );

  return (
    <TypesPageLayout
      title="The 9 Enneagram Types"
      subtitle="Enneagram · 9 Archetypes"
      description="Explore core motivations, fears, and desires behind each Enneagram type."
      icon={Star}
      iconColor="#d97706"
      filterBar={filterBar}
      stats={[['9', 'Types'], ['3', 'Centers'], ['36', 'Questions'], ['10 min', 'Test Time']]}
      ctaText="Which type are you?"
      ctaLink={createPageUrl('EnneagramTest')}
      ctaButtonText="Take the Enneagram Test"
    >
      <AnimatePresence mode="wait">
        <motion.div key={activeCenter} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {displayTypes.map((num, i) => {
            const t = enneagramTypes[num];
            return (
              <motion.div key={num} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <TypeCard
                  id={String(num)}
                  label={t.name}
                  tagline={t.tagline}
                  color={t.color}
                  sublabel={t.center + ' Center'}
                  href={createPageUrl(`EnneagramTypeDetail?type=${num}`)}
                />
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </TypesPageLayout>
  );
}