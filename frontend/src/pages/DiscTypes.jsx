import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { Users } from 'lucide-react';
import TypesPageLayout, { TypeCard } from '@/components/types/TypesPageLayout';

const discTypes = [
  { id: 'D', name: 'Dominance',        color: '#dc2626', tagline: 'Direct, results-oriented, and assertively confident.', traits: ['Bold', 'Decisive', 'Competitive'] },
  { id: 'I', name: 'Influence',        color: '#f59e0b', tagline: 'Enthusiastic, optimistic, and socially magnetic.',      traits: ['Persuasive', 'Inspiring', 'Enthusiastic'] },
  { id: 'S', name: 'Steadiness',       color: '#22c55e', tagline: 'Patient, reliable, and the glue of every team.',        traits: ['Dependable', 'Patient', 'Loyal'] },
  { id: 'C', name: 'Conscientiousness',color: '#3b82f6', tagline: 'Analytical, precise, and quality-obsessed.',            traits: ['Accurate', 'Systematic', 'Objective'] },
];

export default function DiscTypes() {
  React.useEffect(() => { document.title = 'DISC Types | Personality Prism'; }, []);
  const [active, setActive] = useState('all');
  const displayed = active === 'all' ? discTypes : discTypes.filter(t => t.id === active);

  const filterBar = (
    <>
      {[{ id: 'all', name: 'All Styles', color: '#d97706' }, ...discTypes].map(t => (
        <button key={t.id} onClick={() => setActive(t.id)}
          className="px-4 py-1.5 rounded-full text-xs font-bold transition-all border"
          style={active === t.id ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' } : { color: '#7a6d62', background: 'transparent', borderColor: '#E0D6C7' }}>
          {t.id === 'all' ? 'All Styles' : t.name}
        </button>
      ))}
    </>
  );

  return (
    <TypesPageLayout
      title="DISC Behavioral Styles"
      subtitle="DISC · 4 Styles"
      description="Four behavioral profiles shaping how you lead, communicate, and collaborate."
      icon={Users}
      iconColor="#d97706"
      filterBar={filterBar}
      stats={[['4', 'Styles'], ['2', 'Axes'], ['28', 'Questions'], ['8 min', 'Test Time']]}
      ctaText="What's your DISC style?"
      ctaLink={createPageUrl('DiscTest')}
      ctaButtonText="Take the DISC Test"
    >
      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayed.map((t, i) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <TypeCard id={t.id} label={t.name} tagline={t.tagline} color={t.color} traits={t.traits} href={`/DiscTypeDetail?type=${t.id}`} />
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </TypesPageLayout>
  );
}