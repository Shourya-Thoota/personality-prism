import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Shared pre-test intro shell for all 8 assessment runners (MBTI, Enneagram,
// BigFive, Hexaco, Sixteenpf, Hpi, Disc, Mmpi). These screens used to be 8
// near-identical copies of the same JSX with only the icon/copy/legend swapped
// per test — this consolidates the shared shell (back link, icon badge, title,
// optional disclaimer, description, info box, tags, CTA) into one component.
// infoBoxContent (the tip list / scale legend, which differs in shape between
// tests) stays a prop built by each caller rather than a generic renderer, so
// visual output matches the original 8 versions exactly.
export default function TestIntroScreen({
  icon: Icon,
  title,
  subtitle,
  disclaimer = null,
  description,
  descriptionClassName = 'mb-8',
  infoBoxTitle = null,
  infoBoxContent,
  infoBoxClassName = '',
  infoBoxFootnote = null,
  infoBoxFootnoteClassName = 'mt-4 text-xs text-espresso/40',
  tags,
  ctaLabel = 'Begin Test',
  onStart,
  backTo = 'Test',
  backLabel = 'All Tests',
}) {
  const DisclaimerIcon = disclaimer?.icon;
  const disclaimerBlock = disclaimer && (
    <div className={`bg-gold/10 border border-gold/30 rounded-2xl p-4 text-left flex gap-3 ${disclaimer.marginClassName || 'mb-8'}`}>
      {DisclaimerIcon && <DisclaimerIcon className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />}
      <p className="text-sm text-espresso/80">{disclaimer.text}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-12">
      <motion.div className="max-w-2xl w-full text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Link to={createPageUrl(backTo)} className="mb-8 inline-flex min-h-11 items-center rounded-full px-3 text-espresso/60 hover:bg-terracotta/5 hover:text-terracotta md:min-h-0 md:rounded-none md:px-0 md:hover:bg-transparent">
          <ArrowLeft className="w-4 h-4 mr-2" /> {backLabel}
        </Link>
        <div className="w-24 h-24 rounded-3xl bg-terracotta mx-auto mb-8 flex items-center justify-center shadow-lg">
          <Icon className="w-12 h-12 text-cream" />
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-espresso mb-2">{title}</h1>
        <p className="text-sm font-medium text-terracotta mb-4">{subtitle}</p>

        {disclaimer?.position === 'before-description' && disclaimerBlock}

        <p className={`text-lg text-espresso/70 ${descriptionClassName}`}>{description}</p>

        {disclaimer && disclaimer.position !== 'before-description' && disclaimerBlock}

        <div className={`bg-cream rounded-2xl p-6 border border-border mb-8 text-left ${infoBoxClassName}`}>
          {infoBoxTitle && <h3 className="font-semibold text-espresso mb-4">{infoBoxTitle}</h3>}
          {infoBoxContent}
          {infoBoxFootnote && <p className={infoBoxFootnoteClassName}>{infoBoxFootnote}</p>}
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {tags.map((tag) => (
            <span key={tag} className="text-[11px] px-3 py-1 rounded-full bg-terracotta/10 border border-terracotta/20 text-terracotta font-semibold">{tag}</span>
          ))}
        </div>

        <Button onClick={onStart} size="lg" className="bg-terracotta hover:bg-terracotta/90 text-cream px-10 py-6 text-lg rounded-full shadow-md">
          {ctaLabel}
        </Button>
      </motion.div>
    </div>
  );
}
