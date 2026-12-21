import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { FlaskConical } from 'lucide-react';
import TypesPageLayout, { TypeCard } from '@/components/types/TypesPageLayout';

const scales = [
  { id: 'Hs', name: 'Body Awareness',        color: '#ef4444', tagline: 'Attention to physical sensations, energy, and health concerns.', traits: ['Observant', 'Body-aware', 'Reflective'] },
  { id: 'D',  name: 'Mood & Enjoyment',      color: '#6b7280', tagline: 'Everyday mood, energy, hope, and enjoyment.',                  traits: ['Reflective', 'Emotion-aware', 'Thoughtful'] },
  { id: 'Hy', name: 'Social Presentation',   color: '#ec4899', tagline: 'How you present stress and needs around other people.',        traits: ['Expressive', 'Social', 'Composed'] },
  { id: 'Pd', name: 'Independence & Convention', color: '#dc2626', tagline: 'Comfort with rules, expectations, and independent choices.', traits: ['Independent', 'Questioning', 'Flexible'] },
  { id: 'Mf', name: 'Interest Breadth',     color: '#C0573B', tagline: 'Range of aesthetic and emotional interests.',       traits: ['Aesthetic', 'Expressive', 'Open'] },
  { id: 'Pa', name: 'Interpersonal Vigilance', color: '#f97316', tagline: 'Sensitivity to criticism, rejection, and others’ intentions.', traits: ['Alert', 'Sensitive', 'Observant'] },
  { id: 'Pt', name: 'Worry & Self-Doubt',   color: '#f59e0b', tagline: 'Worry, uncertainty, high standards, and self-questioning.', traits: ['Careful', 'Reflective', 'Prepared'] },
  { id: 'Sc', name: 'Unconventional Thinking', color: '#C0573B', tagline: 'Comfort with unusual ideas and feeling different from others.', traits: ['Imaginative', 'Independent', 'Original'] },
  { id: 'Ma', name: 'Energy & Pace',        color: '#22c55e', tagline: 'Everyday energy, speed, excitement, and follow-through.', traits: ['Energetic', 'Fast-moving', 'Enthusiastic'] },
  { id: 'Si', name: 'Social Energy Preference', color: '#0891b2', tagline: 'Preference for solitude, small groups, or frequent social contact.', traits: ['Reserved', 'Reflective', 'Independent'] },
];

export default function WellbeingTypes() {
  React.useEffect(() => { document.title = 'Wellbeing Reflection Areas | Personality Prism'; }, []);
  const [active, setActive] = useState('all');
  const displayed = active === 'all' ? scales : scales.filter(s => s.id === active);

  const filterBar = (
    <>
      <button onClick={() => setActive('all')}
        className="px-3 py-1.5 rounded-full text-xs font-bold transition-all border"
        style={active === 'all' ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' } : { color: '#7a6d62', background: 'transparent', borderColor: '#E0D6C7' }}>
        All
      </button>
      {scales.map(s => (
        <button key={s.id} onClick={() => setActive(s.id)}
          className="px-3 py-1.5 rounded-full text-xs font-bold transition-all border"
          style={active === s.id ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' } : { color: '#7a6d62', background: 'transparent', borderColor: '#E0D6C7' }}>
          {s.name}
        </button>
      ))}
    </>
  );

  return (
    <TypesPageLayout
      title="Wellbeing Reflection Areas"
      subtitle="Non-Clinical Educational Check-In"
      description="A Personality Prism check-in across 10 wellbeing areas for self-reflection. It is not the MMPI or a clinical screen."
      icon={FlaskConical}
      iconColor="#059669"
      filterBar={filterBar}
      stats={[['10', 'Areas'], ['60', 'Questions'], ['Educational', 'Use'], ['12 min', 'Test Time']]}
      ctaText="Explore your wellbeing reflection"
      ctaLink={createPageUrl('MmpiTest')}
      ctaButtonText="Take the Inventory"
    >
      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayed.map((s, i) => (
            <motion.div key={s.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <TypeCard id={s.id} label={s.name} tagline={s.tagline} color={s.color} traits={s.traits} href={`/WellbeingTypeDetail?type=${s.id}`} />
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </TypesPageLayout>
  );
}
