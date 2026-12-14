import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { TrendingUp } from 'lucide-react';
import TypesPageLayout, { TypeCard } from '@/components/types/TypesPageLayout';

const scales = [
  { id: 'ADJ', name: 'Adjustment',               color: '#3b82f6', tagline: 'Emotional stability and composure under pressure.',     traits: ['Resilient', 'Stable', 'Calm'] },
  { id: 'AMB', name: 'Ambition',                 color: '#dc2626', tagline: 'Drive, leadership desire, and competitive energy.',      traits: ['Driven', 'Competitive', 'Leader'] },
  { id: 'SOC', name: 'Sociability',              color: '#f59e0b', tagline: 'Tendency to seek social interaction and attention.',     traits: ['Outgoing', 'Talkative', 'Social'] },
  { id: 'INT', name: 'Interpersonal Sensitivity',color: '#22c55e', tagline: 'Perceptiveness, tact, and warmth with others.',          traits: ['Warm', 'Tactful', 'Empathetic'] },
  { id: 'PRU', name: 'Prudence',                 color: '#6d28d9', tagline: 'Self-discipline, reliability, and rule-following.',      traits: ['Organized', 'Reliable', 'Disciplined'] },
  { id: 'INQ', name: 'Inquisitive',              color: '#C0573B', tagline: 'Intellectual curiosity and creative problem-solving.',   traits: ['Curious', 'Creative', 'Visionary'] },
  { id: 'LEA', name: 'Learning Approach',        color: '#0891b2', tagline: 'Enjoyment of formal education and knowledge-seeking.',  traits: ['Academic', 'Studious', 'Analytical'] },
];

export default function HpiTypes() {
  React.useEffect(() => { document.title = 'Workplace Personality Inventory | Personality Prism'; }, []);
  const [active, setActive] = useState('all');
  const displayed = active === 'all' ? scales : scales.filter(s => s.id === active);

  const filterBar = (
    <>
      <button onClick={() => setActive('all')}
        className="px-4 py-1.5 rounded-full text-xs font-bold transition-all border"
        style={active === 'all' ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' } : { color: '#7a6d62', background: 'transparent', borderColor: '#E0D6C7' }}>
        All Scales
      </button>
      {scales.map(s => (
        <button key={s.id} onClick={() => setActive(s.id)}
          className="px-4 py-1.5 rounded-full text-xs font-bold transition-all border"
          style={active === s.id ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' } : { color: '#7a6d62', background: 'transparent', borderColor: '#E0D6C7' }}>
          {s.name}
        </button>
      ))}
    </>
  );

  return (
    <TypesPageLayout
      title="Workplace Personality Inventory"
      subtitle="Seven Everyday Work Tendencies"
      description="An independent educational Personality Prism inventory reflecting how you may approach work and collaboration. Not the HPI or a hiring tool."
      icon={TrendingUp}
      iconColor="#dc2626"
      filterBar={filterBar}
      stats={[['7', 'Scales'], ['42', 'Facets'], ['50+', 'Questions'], ['12 min', 'Test Time']]}
      ctaText="Explore your workplace personality profile"
      ctaLink={createPageUrl('HpiTest')}
      ctaButtonText="Take the Inventory"
    >
      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayed.map((s, i) => (
            <motion.div key={s.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <TypeCard id={s.id} label={s.name} tagline={s.tagline} color={s.color} traits={s.traits} href={`/HpiTypeDetail?type=${s.id}`} />
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </TypesPageLayout>
  );
}
