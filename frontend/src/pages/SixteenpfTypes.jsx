import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import TypesPageLayout, { SpectrumCard } from '@/components/types/TypesPageLayout';

const factors = [
  { id: 'A',  name: 'Warmth',              color: '#ec4899', high: { title: 'Warm & Attentive',       tagline: 'Caring, attentive, engaged.' },                    low: { title: 'Reserved & Impersonal',     tagline: 'Cool, distant, impersonal.' } },
  { id: 'B',  name: 'Reasoning',           color: '#C0573B', high: { title: 'Abstract Thinker',        tagline: 'Fast, conceptual, analytical.' },                  low: { title: 'Concrete Thinker',          tagline: 'Literal, practical, grounded.' } },
  { id: 'C',  name: 'Emotional Stability', color: '#3b82f6', high: { title: 'Stable & Adaptive',       tagline: 'Calm, mature, consistent.' },                      low: { title: 'Reactive & Changeable',     tagline: 'Moody, easily upset, unstable.' } },
  { id: 'E',  name: 'Dominance',           color: '#dc2626', high: { title: 'Dominant & Assertive',    tagline: 'Forceful, independent, bold.' },                   low: { title: 'Deferential',               tagline: 'Cooperative, avoids conflict.' } },
  { id: 'F',  name: 'Liveliness',          color: '#f59e0b', high: { title: 'Lively & Spontaneous',    tagline: 'Enthusiastic, cheerful.' },                        low: { title: 'Serious & Restrained',      tagline: 'Sober, cautious, measured.' } },
  { id: 'G',  name: 'Rule-Consciousness',  color: '#C0573B', high: { title: 'Rule-Conscious',          tagline: 'Dutiful, principled, conforming.' },               low: { title: 'Non-Conforming',            tagline: 'Expedient, flexible, rule-bending.' } },
  { id: 'H',  name: 'Social Boldness',     color: '#0891b2', high: { title: 'Socially Bold',           tagline: 'Adventurous, thick-skinned.' },                    low: { title: 'Shy & Threat-Sensitive',    tagline: 'Timid, cautious, withdrawn.' } },
  { id: 'I',  name: 'Sensitivity',         color: '#ec4899', high: { title: 'Sensitive & Aesthetic',   tagline: 'Refined, intuitive, tender.' },                    low: { title: 'Utilitarian & Tough',       tagline: 'Pragmatic, realistic, objective.' } },
  { id: 'L',  name: 'Vigilance',           color: '#ef4444', high: { title: 'Vigilant & Skeptical',    tagline: 'Alert, suspicious, questioning.' },                low: { title: 'Trusting & Accepting',      tagline: 'Naïve, open, adaptable.' } },
  { id: 'M',  name: 'Abstractedness',      color: '#C0573B', high: { title: 'Abstracted & Imaginative',tagline: 'Idea-focused, dreamy.' },                          low: { title: 'Practical & Grounded',      tagline: 'Conventional, solution-focused.' } },
  { id: 'N',  name: 'Privateness',         color: '#6b7280', high: { title: 'Private & Discreet',      tagline: 'Calculating, non-disclosing.' },                   low: { title: 'Forthright & Genuine',      tagline: 'Transparent, unpretentious.' } },
  { id: 'O',  name: 'Apprehension',        color: '#f97316', high: { title: 'Apprehensive',            tagline: 'Self-doubting, worried, insecure.' },              low: { title: 'Self-Assured',              tagline: 'Complacent, secure, resilient.' } },
  { id: 'Q1', name: 'Openness to Change',  color: '#22c55e', high: { title: 'Open to Change',          tagline: 'Experimental, liberal, free-thinking.' },          low: { title: 'Traditional',               tagline: 'Conservative, resistant to change.' } },
  { id: 'Q2', name: 'Self-Reliance',       color: '#0891b2', high: { title: 'Self-Reliant',            tagline: 'Individualistic, prefers solitude.' },              low: { title: 'Group-Oriented',            tagline: 'Affiliative, a joiner, community-driven.' } },
  { id: 'Q3', name: 'Perfectionism',       color: '#3b82f6', high: { title: 'Perfectionistic',         tagline: 'Controlled, organized, self-disciplined.' },        low: { title: 'Tolerates Disorder',        tagline: 'Flexible, lax, unexacting.' } },
  { id: 'Q4', name: 'Tension',             color: '#dc2626', high: { title: 'Tense & High-Strung',     tagline: 'Impatient, driven by energy.' },                   low: { title: 'Relaxed & Placid',          tagline: 'Composed, low-drive, patient.' } },
];

export default function SixteenpfTypes() {
  React.useEffect(() => { document.title = '16-Factor Traits | Personality Prism'; }, []);
  const [active, setActive] = useState('all');
  const displayed = active === 'all' ? factors : factors.filter(f => f.id === active);

  const filterBar = (
    <>
      <button onClick={() => setActive('all')}
        className="px-3 py-1.5 rounded-full text-xs font-bold transition-all border"
        style={active === 'all' ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' } : { color: '#7a6d62', background: 'transparent', borderColor: '#E0D6C7' }}>
        All
      </button>
      {factors.map(f => (
        <button key={f.id} onClick={() => setActive(f.id)}
          className="px-3 py-1.5 rounded-full text-xs font-bold transition-all border"
          style={active === f.id ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' } : { color: '#7a6d62', background: 'transparent', borderColor: '#E0D6C7' }}>
          {f.id}
        </button>
      ))}
    </>
  );

  return (
    <TypesPageLayout
      title="16-Factor Trait Guide"
      subtitle="Detailed Educational Trait Profile"
      description="Explore 16 everyday tendencies measured on a spectrum."
      icon={Layers}
      iconColor="#C0573B"
      filterBar={filterBar}
      stats={[['16', 'Factors'], ['185', 'Questions'], ['5', 'Global Factors'], ['25 min', 'Test Time']]}
      ctaText="Get your full 16-factor profile"
      ctaLink={createPageUrl('SixteenpfTest')}
      ctaButtonText="Take the 16-Factor Test"
    >
      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayed.map((f, i) => (
            <Link
              key={f.id}
              to={`/SixteenpfFactorDetail?factor=${f.id}`}
              aria-label={`Explore ${f.name}: high and low poles`}
              className="block rounded-2xl"
            >
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <SpectrumCard {...f} />
              </motion.div>
            </Link>
          ))}
        </motion.div>
      </AnimatePresence>
    </TypesPageLayout>
  );
}