import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { selectBigFiveQuestions } from "@/components/test/bigFiveQuestionsData";
import { scoreBigFiveAssessment } from "@/utils/assessmentScoring";
import GenericQuestionCard from "@/components/test/GenericQuestionCard";
import TestNavigation from "@/components/test/TestNavigation";
import TestIntroScreen from "@/components/test/TestIntroScreen";
import { ArrowLeft, BarChart2 } from "lucide-react";
import { Link } from "react-router-dom";
import { saveResult } from '@/lib/results';
import { saveTypesFirebase } from "@/lib/profileTypes";
import useTestExitGuard from "@/hooks/useTestExitGuard";
import usePaywall from "@/hooks/usePaywall";
import PaywallGate from "@/components/PaywallGate";
import { userStorage, userSession } from "@/utils/userStorage";
import { setJustCompletedFramework } from "@/utils/aiCoachActive";
import useAssessmentProgress, { savedAssessmentQuestions } from "@/hooks/useAssessmentProgress";

const STORAGE_KEY = 'bigfive_test_progress';

const dimensionNames = {
  O: "Openness", C: "Conscientiousness", E: "Extraversion", A: "Agreeableness", N: "Neuroticism"
};

export default function BigFiveTest() {
  const navigate = useNavigate();
  const { hasPaid, loading: paywallLoading, user } = usePaywall();
  const [testStarted, setTestStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const { ConfirmDialog } = useTestExitGuard(testStarted);

  const displayQuestions = useMemo(() => savedAssessmentQuestions(STORAGE_KEY, selectBigFiveQuestions()), []);
  const clearProgress = useAssessmentProgress({ storageKey: STORAGE_KEY, questions: displayQuestions, answers, currentIndex, testStarted, setAnswers, setCurrentIndex, setTestStarted });

  useEffect(() => {
    if (!testStarted) return;
    const interval = setInterval(() => setTotalTime(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [testStarted]);

  const handleAnswer = (value) => {
    const qId = displayQuestions[currentIndex].id;
    setAnswers({ ...answers, [qId]: value });
  };

  const findNext = (currentAnswers = answers) => {
    for (let i = currentIndex + 1; i < displayQuestions.length; i++) {
      if (currentAnswers[displayQuestions[i].id] === undefined) { setCurrentIndex(i); return; }
    }
    for (let i = 0; i < displayQuestions.length; i++) {
      if (currentAnswers[displayQuestions[i].id] === undefined) { setCurrentIndex(i); return; }
    }
    if (currentIndex < displayQuestions.length - 1) setCurrentIndex(prev => prev + 1);
  };

  const calculateResults = () => {
    const results = scoreBigFiveAssessment(displayQuestions, answers, dimensionNames);
    return {
      test_type: 'bigfive',
      scores: results.scores,
      percentages: results.percentages,
      dimension_names: results.dimension_names,
    };
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const results = calculateResults();
    const withDate = { ...results, id: Date.now().toString(), completed_at: new Date().toISOString() };
    userSession.setItem('bigfive_results', JSON.stringify(withDate));
    // Save to DB (cloud) + userStorage fallback
    try {
      await saveResult({
        framework: 'big_five',
        scores: results.scores,
        percentages: results.percentages,
        dimension_names: results.dimension_names,
        completed_at: withDate.completed_at,
      });
    } catch (e) {
      // fallback to user-scoped localStorage
      const history = JSON.parse(userStorage.getItem('bigfive_history') || '[]');
      history.unshift(withDate);
      userStorage.setItem('bigfive_history', JSON.stringify(history.slice(0, 50)));
    }
    // Auto-save BigFive dominant traits to UserProfile
    try {
      // Represent Big Five as top trait by highest percentage
      const topDim = Object.entries(results.percentages).sort((a, b) => b[1] - a[1])[0]?.[0] || 'O';
      const newEntry = { id: Date.now(), system: 'bigfive', value: topDim };
      // Best-effort: a failed type save must not block the result screen.
      await saveTypesFirebase({ merge_system: 'bigfive', saved_types: [newEntry] });
    } catch (e) {}
    clearProgress();
    setJustCompletedFramework('bigfive');
    navigate(createPageUrl('BigFiveResults'));
  };

  const startTest = () => { clearProgress(); setTestStarted(true); setAnswers({}); setCurrentIndex(0); };
  const answeredCount = Object.keys(answers).length;
  const currentQuestion = displayQuestions[currentIndex];

  if (!hasPaid || paywallLoading) {
    return <PaywallGate hasPaid={hasPaid} loading={paywallLoading} user={user} featureName="Big Five Trait Profile" backTo={createPageUrl("Test")} backLabel="All Tests" />;
  }

  if (!testStarted) {
    return (
      <TestIntroScreen
        icon={BarChart2}
        title="Big Five Trait Profile"
        subtitle="Educational self-reflection · five trait dimensions"
        description="Answer 60 questions to reflect on five broad personality dimensions. Questions rotate every session from a pool of 100."
        infoBoxTitle="The 5 dimensions:"
        infoBoxContent={
          <div className="space-y-2">
            {Object.entries(dimensionNames).map(([key, name]) => (
              <div key={key} className="flex items-center gap-3 text-sm text-espresso/70">
                <span className="w-7 h-7 rounded-full bg-terracotta/15 text-terracotta font-bold text-xs flex items-center justify-center">{key}</span>
                <span>{name}</span>
              </div>
            ))}
          </div>
        }
        infoBoxFootnote="Five trait dimensions on a spectrum, for educational self-reflection."
        tags={['Five trait dimensions', 'Educational use only']}
        onStart={startTest}
      />
    );
  }

  return (
    <div className="min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] bg-cream px-4 py-4 md:min-h-screen md:py-8">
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
