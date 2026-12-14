import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { selectMmpiQuestions, mmpiScaleNames } from "@/components/test/mmpiQuestionsData";
import GenericQuestionCard from "@/components/test/GenericQuestionCard";
import TestNavigation from "@/components/test/TestNavigation";
import TestIntroScreen from "@/components/test/TestIntroScreen";
import { ArrowLeft, FlaskConical, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { saveResult } from '@/lib/results';
import useTestExitGuard from "@/hooks/useTestExitGuard";
import usePaywall from "@/hooks/usePaywall";
import PaywallGate from "@/components/PaywallGate";
import { userSession } from "@/utils/userStorage";
import { setJustCompletedFramework } from "@/utils/aiCoachActive";
import useAssessmentProgress, { savedAssessmentQuestions } from "@/hooks/useAssessmentProgress";

const STORAGE_KEY = 'wellbeing_test_progress';

export default function MmpiTest() {
  const navigate = useNavigate();
  const { hasPaid, loading: paywallLoading, user } = usePaywall();
  const [testStarted, setTestStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const { ConfirmDialog } = useTestExitGuard(testStarted);
  const displayQuestions = useMemo(() => savedAssessmentQuestions(STORAGE_KEY, selectMmpiQuestions()), []);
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

  const handleAnswer = (value) => {
    const qId = displayQuestions[currentIndex].id;
    setAnswers({ ...answers, [qId]: value });
  };

  const calculateResults = () => {
    const scaleScores = {};
    const scaleCounts = {};
    Object.keys(mmpiScaleNames).forEach(s => { scaleScores[s] = 0; scaleCounts[s] = 0; });

    displayQuestions.forEach(q => {
      const ans = answers[q.id];
      if (ans === undefined) return;
      scaleScores[q.scale] += ans * q.direction;
      scaleCounts[q.scale]++;
    });

    const percentages = {};
    Object.keys(scaleScores).forEach(s => {
      const count = scaleCounts[s] || 1;
      const maxRaw = count * 3;
      percentages[s] = Math.round(((scaleScores[s] + maxRaw) / (maxRaw * 2)) * 100);
    });

    return { scores: scaleScores, percentages, scale_names: mmpiScaleNames };
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const results = calculateResults();
    const withDate = { ...results, completed_at: new Date().toISOString() };
    userSession.setItem('mmpi_results', JSON.stringify(withDate));
    try {
      await saveResult({ framework: 'mmpi', scores: results.scores, percentages: results.percentages, dimension_names: results.scale_names, completed_at: withDate.completed_at });
    } catch (e) {}
    clearProgress();
    setJustCompletedFramework('mmpi');
    navigate('/MmpiResults');
  };

  const startTest = () => { clearProgress(); setTestStarted(true); setAnswers({}); setCurrentIndex(0); };
  const answeredCount = Object.keys(answers).length;
  const currentQuestion = displayQuestions[currentIndex];

  if (!hasPaid || paywallLoading) {
    return <PaywallGate hasPaid={hasPaid} loading={paywallLoading} user={user} featureName="Wellbeing Self-Reflection" backTo={createPageUrl("Test")} backLabel="All Tests" />;
  }

  if (!testStarted) {
    return (
      <TestIntroScreen
        icon={FlaskConical}
        title="Wellbeing Self-Reflection"
        subtitle="An independent educational reflection"
        disclaimer={{
          icon: AlertCircle,
          position: 'before-description',
          marginClassName: 'mb-6',
          text: (
            <><strong>Independent & educational:</strong> This assessment is an independent Personality Prism reflection. It is not the MMPI or the Minnesota Multiphasic Personality Inventory, Personality Prism is not affiliated with the University of Minnesota Press, and it is <strong>not</strong> a screening or diagnostic tool. It is educational only and not a crisis or medical service. Do not use it for medical or psychological decisions.</>
          ),
        }}
        description="Answer 60 questions across 10 wellbeing areas, then use the scores as prompts to reflect on mood, energy, interests, and social preferences."
        infoBoxTitle="10 scales measured:"
        infoBoxContent={
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(mmpiScaleNames).map(([key, name], index) => (
              <div key={key} className="flex items-center gap-2 text-sm text-espresso/70">
                <span className="w-7 h-6 rounded-md bg-terracotta/15 text-terracotta font-bold text-xs flex items-center justify-center flex-shrink-0">{index + 1}</span>
                <span className="text-xs">{name}</span>
              </div>
            ))}
          </div>
        }
        tags={['Wellbeing reflection', 'Educational use only']}
        ctaLabel="Begin Assessment"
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
        <TestNavigation currentIndex={currentIndex} totalQuestions={displayQuestions.length} hasAnswer={answers[currentQuestion.id] !== undefined} answeredCount={answeredCount} onPrevious={() => setCurrentIndex(prev => Math.max(0, prev - 1))} onNext={() => setCurrentIndex(prev => Math.min(displayQuestions.length - 1, prev + 1))} onSkip={() => findNext()} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      </div>
      <ConfirmDialog />
    </div>
  );
}
