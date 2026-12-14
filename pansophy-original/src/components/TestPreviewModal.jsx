import React, { useId, useState } from 'react';
import { Lock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogPortal, DialogTitle } from '@/components/ui/dialog';
import MobileAppNotice from '@/components/MobileAppNotice';
import { isMobileApp } from '@/utils/mobileApp';

const TEST_DATA = {
  mbti: {
    name: 'Four Preferences Profile',
    description: 'Discover your preference pattern across four pairs of preferences',
    question: 'At a party, you tend to:',
    optionA: 'Interact with many people including strangers',
    optionB: 'Stick to a few close friends or keep to yourself',
    resultTeaser: 'Your preference profile',
  },
  enneagram: {
    name: 'Nine Motivation Patterns',
    description: 'Identify your core motivation and fear across nine patterns',
    question: 'What drives you most in life?',
    optionA: 'Being competent and doing things correctly',
    optionB: 'Feeling loved and connected to others',
    resultTeaser: 'Type 5 — The Investigator',
  },
  bigfive: {
    name: 'Big Five Trait Profile',
    description: 'Reflect on five broad trait dimensions',
    question: 'How often do you come up with new ideas or creative solutions?',
    optionA: 'Very often — I\'m always thinking of new approaches',
    optionB: 'Rarely — I prefer tried and tested methods',
    resultTeaser: 'High Openness · High Conscientiousness',
  },
  hexaco: {
    name: 'Six-Factor Profile',
    description: 'Explore personality across six factors including Honesty-Humility',
    question: 'When making decisions, you prioritize:',
    optionA: 'Fairness and honesty, even if it costs you',
    optionB: 'Practical outcomes and personal benefit',
    resultTeaser: 'High Honesty-Humility · Low Emotionality',
  },
  '16pf': {
    name: '16-Factor Traits',
    description: 'Explore a detailed profile across 16 everyday trait scales',
    question: 'In group settings, you usually:',
    optionA: 'Take charge and direct others naturally',
    optionB: 'Follow the lead of others and support the group',
    resultTeaser: 'High Dominance · High Reasoning',
  },
  hpi: {
    name: 'Workplace Personality Inventory',
    description: 'Reflect on seven everyday tendencies in work settings',
    question: 'At work, you are most motivated by:',
    optionA: 'Achieving results and outperforming expectations',
    optionB: 'Maintaining harmony and avoiding conflict',
    resultTeaser: 'High Ambition · High Sociability',
  },
  disc: {
    name: 'Four Styles Profile',
    description: 'Understand your behavioral style across four dimensions',
    question: 'When facing a challenge, your first instinct is to:',
    optionA: 'Take immediate action and push forward',
    optionB: 'Analyze the situation carefully before acting',
    resultTeaser: 'D-Type — The Driver',
  },
  mmpi: {
    name: 'Wellbeing Reflection',
    description: 'Reflect on your wellbeing across 10 non-clinical areas',
    question: 'Over the past two weeks, how often have you felt genuinely happy?',
    optionA: 'Most of the time',
    optionB: 'Rarely or not at all',
    resultTeaser: 'Flourishing · High Purpose Score',
  },
};

const UNLOCK_FEATURES = [
  'Current self-reflection assessments',
  'Detailed results breakdown for every test',
  'Unlimited retakes and saved result history',
  'Access with the one-time plan',
];

const LINKED_ACCESS_FEATURES = [
  'Current self-reflection assessments',
  'Detailed results breakdown for every test',
  'Unlimited retakes and saved result history',
  'Access restored through the signed-in account',
];

// Only some tests have preview content authored below. Callers should check
// this before rendering the modal and fall back to skipping straight to
// unlock/start instead of opening an empty dialog for the rest.
export function hasPreviewContent(testId) {
  return Boolean(TEST_DATA[testId]);
}

export default function TestPreviewModal({ testId, onClose, onUnlock }) {
  const [selected, setSelected] = useState(null);
  const data = TEST_DATA[testId];
  const mobileApp = isMobileApp();
  const titleId = useId();

  if (!data) return null;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogPortal>
        <DialogContent
          hideClose
          aria-labelledby={titleId}
          className="w-full max-w-[520px] gap-0 overflow-y-auto rounded-2xl border-0 p-0 sm:rounded-2xl"
          style={{ maxHeight: '90vh', padding: 32 }}
        >
          <div className="flex items-start justify-between pr-2">
            <DialogTitle id={titleId} className="text-xl font-bold text-gray-900 pr-8 mb-1 text-left">
              {data.name} Preview
            </DialogTitle>
            <DialogClose asChild>
              <button
                type="button"
                className="-mr-2 -mt-1 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-terracotta focus:ring-offset-2 rounded-full p-1"
                aria-label="Close preview"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </DialogClose>
          </div>
          <p className="text-sm text-gray-600 mb-6">{data.description}</p>

          {/* Sample Question */}
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Sample Question</p>
          <p className="text-sm font-semibold text-gray-800 mb-3">{data.question}</p>
          <div role="group" aria-label="Sample question answer choices" className="flex flex-col sm:flex-row gap-2 mb-6">
            {[data.optionA, data.optionB].map((opt, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
                className="flex-1 px-4 py-2.5 rounded-full text-sm font-medium border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                style={selected === i
                  ? { background: '#C0573B', color: '#fff', borderColor: '#C0573B' }
                  : { background: 'rgba(192,87,59,0.06)', color: '#3A2E27', borderColor: 'rgba(192,87,59,0.3)' }
                }
              >
                {opt}
              </button>
            ))}
          </div>

          {/* Result Teaser */}
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Your Result</p>
          <div className="rounded-xl bg-gray-50 p-4 flex flex-col items-center gap-2 mb-6" style={{ borderRadius: 12 }}>
            <Lock className="w-6 h-6 text-gray-500" aria-hidden="true" />
            <p className="text-base font-bold text-gray-900 select-none" style={{ filter: 'blur(4px)' }} aria-hidden="true">
              {data.resultTeaser}
            </p>
            <p className="text-xs text-gray-600">
              {mobileApp ? 'Linked test access is required to reveal your type' : 'Unlock to reveal your type'}
            </p>
          </div>

          {/* What You Get */}
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
            {mobileApp ? 'Available with Linked Test Access' : 'What You Unlock for $1'}
          </p>
          <ul className="flex flex-col gap-2 mb-6">
            {(mobileApp ? LINKED_ACCESS_FEATURES : UNLOCK_FEATURES).map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                <CheckCircle className="w-4 h-4 text-terracotta flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          {/* CTA */}
          {mobileApp ? (
            <MobileAppNotice className="py-3" />
          ) : (
            <>
              <Button
                onClick={onUnlock}
                className="w-full bg-terracotta hover:bg-terracotta/90 text-cream font-bold rounded-xl focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                style={{ height: 48, fontSize: 16 }}
              >
                Unlock Tests Access — $1 One-Time
              </Button>
              <p className="mt-2 text-center text-base text-espresso/70 md:text-xs md:text-gray-600">Secure payment · No subscription · No recurring charges</p>
              <p className="mt-1 text-center text-base text-espresso/70 md:text-xs md:text-gray-600">AI Coach is available separately with All-Access.</p>
            </>
          )}
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
