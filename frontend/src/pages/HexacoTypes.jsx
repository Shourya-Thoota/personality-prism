import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import TypesPageLayout, { SpectrumCard } from '@/components/types/TypesPageLayout';

const factors = [
  { id: 'H', name: 'Honesty-Humility', color: '#0891b2', high: { title: 'The Sincere Ethical',    tagline: 'Genuine, fair, non-manipulative.' },     low: { title: 'The Shrewd Pragmatist',    tagline: 'Strategic, self-interested, flattering.' } },
  { id: 'E', name: 'Emotionality',     color: '#ec4899', high: { title: 'The Empathetic Worrier',  tagline: 'Emotionally sensitive, deeply empathetic.' }, low: { title: 'The Fearless Stoic',    tagline: 'Calm, detached, emotionally resilient.' } },
  { id: 'X', name: 'Extraversion',     color: '#f59e0b', high: { title: 'The Social Energizer',    tagline: 'Outgoing, confident, socially vibrant.' },  low: { title: 'The Quiet Loner',          tagline: 'Reserved, shy, self-sufficient.' } },
  { id: 'A', name: 'Agreeableness',    color: '#22c55e', high: { title: 'The Forgiving Peacemaker',tagline: 'Tolerant, gentle, quick to forgive.' },     low: { title: 'The Critical Competitor',  tagline: 'Critical, stubborn, unafraid of conflict.' } },
  { id: 'C', name: 'Conscientiousness',color: '#3b82f6', high: { title: 'The Diligent Perfectionist', tagline: 'Organized, thorough, self-disciplined.' }, low: { title: 'The Carefree Improviser', tagline: 'Flexible, spontaneous, rule-bending.' } },
  { id: 'O', name: 'Openness',         color: '#C0573B', high: { title: 'The Creative Thinker',    tagline: 'Curious, imaginative, drawn to ideas.' },   low: { title: 'The Practical Conventionalist', tagline: 'Concrete, conventional, grounded.' } },
];

export default function HexacoTypes() {
  React.useEffect(() => { document.title = 'HEXACO Types | Personality Prism'; }, []);
  const [active, setActive] = useState('all');
  const displayed = active === 'all' ? factors : factors.filter(f => f.id === active);

  const filterBar = (
    <>
      {[{ id: 'all', name: 'All Factors', color: '#0891b2' }, ...factors].map(f => (
        <button key={f.id} onClick={() => setActive(f.id)}
          className="px-4 py-1.5 rounded-full text-xs font-bold transition-all border"
          style={active === f.id ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' } : { color: '#7a6d62', background: 'transparent', borderColor: '#E0D6C7' }}>
          {f.id === 'all' ? 'All Factors' : f.name}
        </button>
      ))}
    </>
  );

  return (
    <TypesPageLayout
      title="HEXACO Factors"
      subtitle="HEXACO · 6-Factor Model"
      description="Extends five familiar trait dimensions with Honesty-Humility for a six-factor reflection."
      icon={Shield}
      iconColor="#0891b2"
      filterBar={filterBar}
      stats={[['6', 'Factors'], ['24', 'Facets'], ['60', 'Questions'], ['10 min', 'Test Time']]}
      ctaText="Discover your HEXACO profile"
      ctaLink={createPageUrl('HexacoTest')}
      ctaButtonText="Take the HEXACO Test"
    >
      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayed.map((f, i) => (
            <Link
              key={f.id}
              to={`/HexacoFactorDetail?factor=${f.id}`}
              aria-label={`Explore ${f.name}: high and low poles`}
              className="block rounded-2xl"
            >
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <SpectrumCard {...f} />
              </motion.div>
            </Link>
          ))}
        </motion.div>
      </AnimatePresence>
    </TypesPageLayout>
  );
}