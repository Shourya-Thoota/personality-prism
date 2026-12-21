import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { selectDiscQuestions } from "@/components/test/discQuestionsData";
import GenericQuestionCard from "@/components/test/GenericQuestionCard";
import TestNavigation from "@/components/test/TestNavigation";
import TestIntroScreen from "@/components/test/TestIntroScreen";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { saveResult } from '@/lib/results';
import useTestExitGuard from "@/hooks/useTestExitGuard";
import usePaywall from "@/hooks/usePaywall";
import PaywallGate from "@/components/PaywallGate";
import { userSession } from "@/utils/userStorage";
import { setJustCompletedFramework } from "@/utils/aiCoachActive";
import { scoreDiscAssessment } from "@/utils/assessmentScoring";
import useAssessmentProgress, { savedAssessmentQuestions } from "@/hooks/useAssessmentProgress";

const STORAGE_KEY = 'disc_test_progress';

const discDimensionNames = {
  D: "Dominance", I: "Influence", S: "Steadiness", C: "Conscientiousness"
};

export default function DiscTest() {
  const navigate = useNavigate();
  const { hasPaid, loading: paywallLoading, user } = usePaywall();
  const [testStarted, setTestStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const [scoringNotice, setScoringNotice] = useState('');
  const { ConfirmDialog } = useTestExitGuard(testStarted);
  const displayQuestions = useMemo(() => savedAssessmentQuestions(STORAGE_KEY, selectDiscQuestions()), []);
  const clearProgress = useAssessmentProgress({ storageKey: STORAGE_KEY, questions: displayQuestions, answers, currentIndex, testStarted, setAnswers, setCurrentIndex, setTestStarted });

  useEffect(() => {
    if (!testStarted) return;
    const interval = setInterval(() => setTotalTime(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [testStarted]);

  useEffect(() => {
    if (scoringNotice) document.getElementById('disc-scoring-notice')?.focus();
  }, [scoringNotice]);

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

  const calculateResults = () => scoreDiscAssessment(displayQuestions, answers, discDimensionNames);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const results = calculateResults();
    if (results.is_inconclusive) {
      const tied = results.confidence.tied_styles.map((style) => discDimensionNames[style]).join(', ');
      setScoringNotice(`Your highest style scores are tied across ${tied}. We will not default this result to Dominance. Review any Neutral or uncertain responses, then submit again.`);
      setIsSubmitting(false);
      return;
    }
    const withDate = { ...results, completed_at: new Date().toISOString() };
    userSession.setItem('disc_results', JSON.stringify(withDate));
    try {
      await saveResult({ framework: 'disc', scores: results.scores, percentages: results.percentages, primary_type_name: results.dominant_style || null, dimension_names: results.dimension_names, completed_at: withDate.completed_at });
    } catch {}
    clearProgress();
    setJustCompletedFramework('disc');
    navigate('/DiscResults');
  };

  const startTest = () => { clearProgress(); setTestStarted(true); setAnswers({}); setCurrentIndex(0); setScoringNotice(''); };
  const answeredCount = Object.keys(answers).length;
  const currentQuestion = displayQuestions[currentIndex];

  if (!hasPaid || paywallLoading) {
    return <PaywallGate hasPaid={hasPaid} loading={paywallLoading} user={user} featureName="Four Communication Styles" backTo={createPageUrl("Test")} backLabel="All Tests" />;
  }

  const discDescriptions = {
    D: "Focus on results and bottom line. Direct, decisive, and driven.",
    I: "Emphasize influence and relationships. Enthusiastic, optimistic, collaborative.",
    S: "Value stability and cooperation. Patient, reliable, and supportive.",
    C: "Prioritize quality and accuracy. Analytical, systematic, and careful.",
  };

  if (!testStarted) {
    return (
      <TestIntroScreen
        icon={Users}
        title="Four Communication Styles"
        subtitle="Educational self-reflection · four behavioral styles"
        description="Answer 60 questions to discover your behavioral style across Dominance, Influence, Steadiness, and Conscientiousness."
        infoBoxClassName="space-y-3"
        infoBoxContent={
          Object.entries(discDescriptions).map(([key, desc]) => (
            <div key={key} className="flex gap-3 text-sm text-espresso/70">
              <span className="w-7 h-7 rounded-full bg-terracotta/15 text-terracotta font-bold text-xs flex items-center justify-center flex-shrink-0">{key}</span>
              <span><strong>{discDimensionNames[key]}:</strong> {desc}</span>
            </div>
          ))
        }
        tags={['Four communication styles', 'Educational use only']}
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
        {scoringNotice && (
          <div
            id="disc-scoring-notice"
            role="alert"
            tabIndex={-1}
            className="mb-6 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-espresso outline-none focus:ring-2 focus:ring-gold"
          >
            <p className="font-semibold">No clear style yet</p>
            <p className="mt-1 text-sm leading-relaxed text-espresso/70">{scoringNotice}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="border-gold/40"
                onClick={() => setCurrentIndex(0)}
              >
                Review answers
              </Button>
              <Button type="button" size="sm" onClick={handleSubmit} disabled={isSubmitting}>
                Check result again
              </Button>
            </div>
          </div>
        )}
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
