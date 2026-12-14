import React, { useState, useMemo, useEffect } from 'react';
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { decisionLensQuestions, decisionLensDimensions, decisionLensTypes } from "@/components/test/decisionLensQuestionsData";
import { scorePansophyDimensionalAssessment } from "@/utils/assessmentScoring";
import GenericQuestionCard from "@/components/test/GenericQuestionCard";
import TestNavigation from "@/components/test/TestNavigation";
import TestIntroScreen from "@/components/test/TestIntroScreen";
import { Scale } from "lucide-react";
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

const STORAGE_KEY = 'decision_lens_test_progress';

// Shuffle presentation order only — every one of the 42 items is used each
// session (the source package supplies a fixed item count).
function shuffledDecisionLensQuestions() {
  return [...decisionLensQuestions].sort(() => Math.random() - 0.5);
}

export default function DecisionLensTest() {
  const navigate = useNavigate();
  const { hasPaid, loading: paywallLoading, user } = usePaywall();
  const [testStarted, setTestStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const { ConfirmDialog } = useTestExitGuard(testStarted);

  const displayQuestions = useMemo(() => savedAssessmentQuestions(STORAGE_KEY, shuffledDecisionLensQuestions()), []);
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

  const calculateResults = () => scorePansophyDimensionalAssessment(displayQuestions, answers, decisionLensDimensions, decisionLensTypes);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const results = calculateResults();
    const withDate = { ...results, id: Date.now().toString(), completed_at: new Date().toISOString() };
    userSession.setItem('decision_lens_results', JSON.stringify(withDate));
    try {
      await saveResult({
        framework: 'decision_lens',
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
      const history = JSON.parse(userStorage.getItem('decision_lens_history') || '[]');
      history.unshift(withDate);
      userStorage.setItem('decision_lens_history', JSON.stringify(history.slice(0, 50)));
    }
    // No saveTypesFirebase call — consistent with every non-MBTI/Enneagram/
    // BigFive framework.
    clearProgress();
    setJustCompletedFramework('decision_lens');
    navigate(createPageUrl('DecisionLensResults'));
  };

  const startTest = () => { clearProgress(); setTestStarted(true); setAnswers({}); setCurrentIndex(0); };
  const answeredCount = Object.keys(answers).length;
  const currentQuestion = displayQuestions[currentIndex];

  if (!hasPaid || paywallLoading) {
    return <PaywallGate hasPaid={hasPaid} loading={paywallLoading} user={user} featureName="Decision Lens" backTo={createPageUrl("Test")} backLabel="All Tests" />;
  }

  if (!testStarted) {
    return (
      <TestIntroScreen
        icon={Scale}
        title="Personality Prism Decision Lens"
        subtitle="Research beta · seven decision-making dimensions"
        description="Answer 42 questions to reflect on how you use evidence, analysis, intuition, uncertainty, commitment, risk, and perspective when making a choice."
        infoBoxTitle="The 7 dimensions:"
        infoBoxContent={
          <div className="space-y-2">
            {Object.entries(decisionLensDimensions).map(([key, dim]) => (
              <div key={key} className="flex items-center gap-3 text-sm text-espresso/70">
                <span className="w-7 h-7 rounded-full bg-terracotta/15 text-terracotta font-bold text-xs flex items-center justify-center">{key}</span>
                <span>{dim.name}</span>
              </div>
            ))}
          </div>
        }
        infoBoxFootnote="A research-beta Personality Prism framework. Not a diagnosis, clinical instrument, or hiring tool."
        tags={['Seven decision dimensions', 'Research beta']}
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
