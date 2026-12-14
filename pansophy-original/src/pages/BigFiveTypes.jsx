import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { BarChart2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import TypesPageLayout, { SpectrumCard } from '@/components/types/TypesPageLayout';

const traits = [
  { id: "O", name: "Openness",          color: "#C0573B", high: { title: "The Curious Explorer",     tagline: "Imaginative, creative, open to new ideas." },     low: { title: "The Grounded Realist",       tagline: "Practical, conventional, focused on reality." } },
  { id: "C", name: "Conscientiousness", color: "#3b82f6", high: { title: "The Diligent Planner",     tagline: "Organized, dependable, self-disciplined." },       low: { title: "The Flexible Spontaneous",   tagline: "Adaptable, easygoing, lives in the moment." } },
  { id: "E", name: "Extraversion",      color: "#f59e0b", high: { title: "The Social Energizer",     tagline: "Outgoing, enthusiastic, energized by people." },   low: { title: "The Thoughtful Introvert",   tagline: "Reserved, reflective, energized by solitude." } },
  { id: "A", name: "Agreeableness",     color: "#22c55e", high: { title: "The Compassionate Helper",  tagline: "Cooperative, trusting, caring." },                low: { title: "The Direct Challenger",      tagline: "Competitive, skeptical, bluntly honest." } },
  { id: "N", name: "Neuroticism",       color: "#ef4444", high: { title: "The Sensitive Soul",        tagline: "Emotionally expressive, deeply feeling." },       low: { title: "The Resilient Rock",         tagline: "Calm, stable, handles stress with ease." } },
];

export default function BigFiveTypes() {
  React.useEffect(() => { document.title = 'Big Five Traits | Personality Prism'; }, []);
  const [activeTrait, setActiveTrait] = useState('all');
  const displayed = activeTrait === 'all' ? traits : traits.filter(t => t.id === activeTrait);

  const filterBar = (
    <>
      {[{ id: 'all', name: 'All Traits', color: '#059669' }, ...traits].map(t => (
        <button key={t.id} onClick={() => setActiveTrait(t.id)}
          className="px-4 py-1.5 rounded-full text-xs font-bold transition-all border"
          style={activeTrait === t.id ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' } : { color: '#7a6d62', background: 'transparent', borderColor: '#E0D6C7' }}>
          {t.id === 'all' ? 'All Traits' : t.name}
        </button>
      ))}
    </>
  );

  return (
    <TypesPageLayout
      title="The Big Five (OCEAN)"
      subtitle="Big Five · OCEAN Model"
      description="Five broad personality dimensions, each on a spectrum, for educational self-reflection."
      icon={BarChart2}
      iconColor="#059669"
      filterBar={filterBar}
      stats={[['5', 'Traits'], ['2', 'Poles Each'], ['50', 'Questions'], ['8 min', 'Test Time']]}
      ctaText="Where do you land on each dimension?"
      ctaLink={createPageUrl('BigFiveTest')}
      ctaButtonText="Take the Big Five Test"
    >
      <AnimatePresence mode="wait">
        <motion.div key={activeTrait} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayed.map((trait, i) => (
            <Link
              key={trait.id}
              to={`/BigFiveTraitDetail?trait=${trait.id}`}
              aria-label={`Explore ${trait.name}: high and low poles`}
              className="block rounded-2xl"
            >
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <SpectrumCard {...trait} />
              </motion.div>
            </Link>
          ))}
        </motion.div>
      </AnimatePresence>
    </TypesPageLayout>
  );
}