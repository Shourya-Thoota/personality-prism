import React, { useState, useMemo, useEffect } from 'react';
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { traitMosaicQuestions, traitMosaicDimensions, traitMosaicTypes } from "@/components/test/traitMosaicQuestionsData";
import { scorePansophyDimensionalAssessment } from "@/utils/assessmentScoring";
import GenericQuestionCard from "@/components/test/GenericQuestionCard";
import TestNavigation from "@/components/test/TestNavigation";
import TestIntroScreen from "@/components/test/TestIntroScreen";
import { Puzzle } from "lucide-react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { saveResult } from '@/lib/results';
import useTestExitGuard from "@/hooks/useTestExitGuard";
import usePaywall from "@/hooks/usePaywall";
import PaywallGate from "@/components/PaywallGate";
import { userStorage, userSession } from "@/utils/userStorage";
import { setJustCompletedFramework } from "@/utils/aiCoachActive";
import useAssessmentProgress, { savedAssessmentQuestions } from "@/hooks/useAssessmentProgress";
import useAutoAdvance from "@/hooks/useAutoAdvance";

const STORAGE_KEY = 'trait_mosaic_test_progress';

// Shuffle presentation order only — every one of the 40 items is used each
// session (the source package supplies a fixed item count, unlike the
// legacy Big Five bank's 100-item rotating pool).
function shuffledTraitMosaicQuestions() {
  return [...traitMosaicQuestions].sort(() => Math.random() - 0.5);
}

export default function TraitMosaicTest() {
  const navigate = useNavigate();
  const { hasPaid, loading: paywallLoading, user } = usePaywall();
  const [testStarted, setTestStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const { ConfirmDialog } = useTestExitGuard(testStarted);

  const displayQuestions = useMemo(() => savedAssessmentQuestions(STORAGE_KEY, shuffledTraitMosaicQuestions()), []);
  const clearProgress = useAssessmentProgress({ storageKey: STORAGE_KEY, questions: displayQuestions, answers, currentIndex, testStarted, setAnswers, setCurrentIndex, setTestStarted });

  useEffect(() => {
    if (!testStarted) return;
    const interval = setInterval(() => setTotalTime(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [testStarted]);

  const findNext = (currentAnswers = answers) => {
    for (let i = currentIndex + 1; i < displayQuestions.length; i++) {
      if (currentAnswers[displayQuestions[i].id] === undefined) { setCurrentIndex(i); return; }
    }
    for (let i = 0; i < displayQuestions.length; i++) {
      if (currentAnswers[displayQuestions[i].id] === undefined) { setCurrentIndex(i); return; }
    }
    if (currentIndex < displayQuestions.length - 1) setCurrentIndex(prev => prev + 1);
  };

  const advanceAfterAnswer = useAutoAdvance({
    currentIndex,
    totalQuestions: displayQuestions.length,
    setCurrentIndex,
  });

  const handleAnswer = (value) => {
    const qId = displayQuestions[currentIndex].id;
    setAnswers((prev) => ({ ...prev, [qId]: value }));
    advanceAfterAnswer();
  };

  const calculateResults = () => scorePansophyDimensionalAssessment(displayQuestions, answers, traitMosaicDimensions, traitMosaicTypes);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const results = calculateResults();
    const withDate = { ...results, id: Date.now().toString(), completed_at: new Date().toISOString() };
    userSession.setItem('trait_mosaic_results', JSON.stringify(withDate));
    // Save to DB (cloud) + userStorage fallback
    try {
      await saveResult({
        framework: 'trait_mosaic',
        scores: results.scores,
        percentages: results.percentages,
        dimension_names: results.dimension_names,
        primary_type_id: results.primaryType?.id || null,
        primary_type_name: results.primaryType?.name || null,
        secondary_type_id: results.secondaryType?.id || null,
        secondary_type_name: results.secondaryType?.name || null,
        blended: results.blended,
        confidence: results.confidence,
        assessment_version: '1.0.0',
        completed_at: withDate.completed_at,
      });
    } catch (e) {
      // fallback to user-scoped localStorage
      const history = JSON.parse(userStorage.getItem('trait_mosaic_history') || '[]');
      history.unshift(withDate);
      userStorage.setItem('trait_mosaic_history', JSON.stringify(history.slice(0, 50)));
    }
    // No saveTypesFirebase call here — consistent with every non-MBTI/
    // Enneagram/BigFive framework (Hexaco/Sixteenpf/Hpi/Disc/Mmpi), none of
    // which auto-save to userProfiles/{uid}.saved_types either.
    clearProgress();
    setJustCompletedFramework('trait_mosaic');
    navigate(createPageUrl('TraitMosaicResults'));
  };

  const startTest = () => { clearProgress(); setTestStarted(true); setAnswers({}); setCurrentIndex(0); };
  const answeredCount = Object.keys(answers).length;
  const currentQuestion = displayQuestions[currentIndex];

  if (!hasPaid || paywallLoading) {
    return <PaywallGate hasPaid={hasPaid} loading={paywallLoading} user={user} featureName="Trait Mosaic" backTo={createPageUrl("Test")} backLabel="All Tests" />;
  }

  if (!testStarted) {
    return (
      <TestIntroScreen
        icon={Puzzle}
        title="Personality Prism Trait Mosaic"
        subtitle="Research beta · five broad trait dimensions"
        description="Answer 40 questions to reflect on how exploration, social energy, cooperation, follow-through, and emotional sensitivity combine for you."
        infoBoxTitle="The 5 dimensions:"
        infoBoxContent={
          <div className="space-y-2">
            {Object.entries(traitMosaicDimensions).map(([key, dim]) => (
              <div key={key} className="flex items-center gap-3 text-sm text-espresso/70">
                <span className="w-7 h-7 rounded-full bg-terracotta/15 text-terracotta font-bold text-xs flex items-center justify-center">{key}</span>
                <span>{dim.name}</span>
              </div>
            ))}
          </div>
        }
        infoBoxFootnote="A research-beta Personality Prism framework. Not a diagnosis, clinical instrument, or hiring tool."
        tags={['Five trait dimensions', 'Research beta']}
        onStart={startTest}
      />
    );
  }

  return (
    <div className="min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] bg-cream px-4 pb-28 pt-4 md:min-h-screen md:pb-8 md:pt-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-5 flex items-center justify-between md:mb-8">
          <Link to={createPageUrl("Test")} className="-ml-3 flex min-h-11 items-center rounded-full px-3 text-espresso/60 hover:bg-terracotta/5 hover:text-terracotta md:ml-0 md:min-h-0 md:rounded-none md:px-0 md:hover:bg-transparent"><ArrowLeft className="w-4 h-4 mr-2" />Exit</Link>
          <div className="flex items-center gap-2 px-3 py-1 bg-cream rounded-2xl border border-border shadow-sm">
            <div className="w-2 h-2 rounded-full bg-terracotta animate-pulse" />
            <span className="text-sm font-medium text-espresso/70">{Math.floor(totalTime / 60)}:{(totalTime % 60).toString().padStart(2, '0')}</span>
          </div>
        </div>

        <div className="mx-auto mb-8 hidden w-full max-w-3xl md:block">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-espresso/60">{answeredCount} of {displayQuestions.length} answered</span>
            <span className="text-sm font-bold text-terracotta">{Math.round((answeredCount / displayQuestions.length) * 100)}%</span>
          </div>
          <div className="relative h-2 bg-border rounded-full overflow-hidden">
            <motion.div className="absolute inset-y-0 left-0 bg-terracotta rounded-full" initial={{ width: 0 }} animate={{ width: `${(answeredCount / displayQuestions.length) * 100}%` }} transition={{ duration: 0.3 }} />
          </div>
        </div>

        <div className="min-h-0 md:flex md:min-h-[400px] md:items-center">
          <AnimatePresence mode="wait">
            <GenericQuestionCard key={currentQuestion.id} question={currentQuestion} currentAnswer={answers[currentQuestion.id] ?? null} onAnswer={handleAnswer} questionNumber={currentIndex + 1} totalQuestions={displayQuestions.length} answeredCount={answeredCount} />
          </AnimatePresence>
        </div>

        <TestNavigation currentIndex={currentIndex} totalQuestions={displayQuestions.length} hasAnswer={answers[currentQuestion.id] !== undefined} answeredCount={answeredCount} onPrevious={() => setCurrentIndex(prev => Math.max(0, prev - 1))} onNext={() => setCurrentIndex(prev => Math.min(displayQuestions.length - 1, prev + 1))} onSkip={findNext} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      </div>
      <ConfirmDialog />
    </div>
  );
}
