import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { questions, shuffleQuestions } from "@/components/test/questionsData";
import QuestionCard from "@/components/test/QuestionCard";
import ProgressBar from "@/components/test/ProgressBar";
import TestNavigation from "@/components/test/TestNavigation";
import TestIntroScreen from "@/components/test/TestIntroScreen";
import { saveResult } from '@/lib/results';
import { saveTypesFirebase } from "@/lib/profileTypes";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Brain, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import useTestExitGuard from "@/hooks/useTestExitGuard";
import usePaywall from "@/hooks/usePaywall";
import PaywallGate from "@/components/PaywallGate";
import { userSession } from "@/utils/userStorage";
import { setJustCompletedFramework } from "@/utils/aiCoachActive";
import { scoreMbtiAssessment } from "@/utils/assessmentScoring";
import useAssessmentProgress, { savedAssessmentQuestions } from "@/hooks/useAssessmentProgress";

const STORAGE_KEY = 'mbti_test_progress';

export default function MBTITest() {
  const navigate = useNavigate();
  const { hasPaid, loading: paywallLoading, user } = usePaywall();
  const [testStarted, setTestStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const [scoringNotice, setScoringNotice] = useState('');
  const { ConfirmDialog } = useTestExitGuard(testStarted, true);

  // Shuffle and pick 60 questions once per session
  const displayQuestions = useMemo(() => {
    const shuffled = shuffleQuestions(questions);
    return savedAssessmentQuestions(STORAGE_KEY, shuffled.slice(0, 60));
  }, []);
  const clearProgress = useAssessmentProgress({ storageKey: STORAGE_KEY, questions: displayQuestions, answers, currentIndex, testStarted, setAnswers, setCurrentIndex, setTestStarted });

  useEffect(() => {
    if (!testStarted) return;
    const interval = setInterval(() => setTotalTime(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [testStarted]);

  useEffect(() => {
    if (scoringNotice) document.getElementById('mbti-scoring-notice')?.focus();
  }, [scoringNotice]);

  const findNextQuestion = (updatedAnswers = answers) => {
    for (let i = currentIndex + 1; i < displayQuestions.length; i++) {
      if (updatedAnswers[displayQuestions[i].id] === undefined) { setCurrentIndex(i); return; }
    }
    for (let i = 0; i < displayQuestions.length; i++) {
      if (updatedAnswers[displayQuestions[i].id] === undefined) { setCurrentIndex(i); return; }
    }
    if (currentIndex < displayQuestions.length - 1) setCurrentIndex(prev => prev + 1);
  };

  const handleAnswer = (value) => {
    const questionId = displayQuestions[currentIndex].id;
    setAnswers({ ...answers, [questionId]: value });
  };

  const calculateResults = () => scoreMbtiAssessment(displayQuestions, answers);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const results = calculateResults();
    if (results.is_inconclusive) {
      const labels = {
        EI: 'Extraversion / Introversion',
        SN: 'Sensing / Intuition',
        TF: 'Thinking / Feeling',
        JP: 'Judging / Prospecting',
      };
      const tied = results.confidence.tied_dimensions.map((dimension) => labels[dimension]).join(', ');
      setScoringNotice(`Your answers are tied on ${tied}. We will not assign a personality type from a tie. Review any Neutral or uncertain responses, then submit again.`);
      setIsSubmitting(false);
      return;
    }
    try {
      await saveResult({ framework: 'mbti', primary_type_name: results.personality_type, scores: results.scores, completed_at: new Date().toISOString() });
    } catch {}
    // Auto-save MBTI type to UserProfile
    try {
      const newEntry = { id: Date.now(), system: 'mbti', value: results.personality_type };
      // Best-effort: a failed type save must not block the result screen.
      await saveTypesFirebase({ merge_system: 'mbti', saved_types: [newEntry] });
    } catch {}
    clearProgress();
    userSession.setItem('mbti_results', JSON.stringify(results));
    setJustCompletedFramework('mbti');
    navigate(createPageUrl('Results'));
  };

  const startTest = () => {
    setTestStarted(true);
    setAnswers({});
    setCurrentIndex(0);
    setTotalTime(0);
    setScoringNotice('');
    clearProgress();
  };

  const answeredCount = Object.keys(answers).length;

  if (displayQuestions.length === 0 || currentIndex >= displayQuestions.length) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-terracotta border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (!hasPaid || paywallLoading) {
    return <PaywallGate hasPaid={hasPaid} loading={paywallLoading} user={user} featureName="Four Preferences Profile" backTo={createPageUrl("Test")} backLabel="All Tests" />;
  }

  const currentQuestion = displayQuestions[currentIndex];

  if (!testStarted) {
    return (
      <TestIntroScreen
        icon={Brain}
        title="Four Preferences Profile"
        subtitle="Educational self-reflection · four preference pairs"
        description="Answer 60 questions to discover your 4-letter personality type. Questions rotate each session for fresh insights."
        infoBoxTitle="Before you start:"
        infoBoxContent={
          <ul className="space-y-3 text-espresso/70">
            {["Answer based on who you actually are, not who you want to be", "Go with your first instinct—don't overthink", "Takes about 10 minutes to complete", "Your progress is saved automatically"].map((tip, i) => (
              <li key={i} className="flex items-start gap-3"><Sparkles className="w-5 h-5 text-terracotta flex-shrink-0 mt-0.5" /><span>{tip}</span></li>
            ))}
          </ul>
        }
        tags={['Four preference pairs', 'Educational use only']}
        onStart={startTest}
      />
    );
  }

  return (
    <div className="min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] bg-cream px-4 py-4 md:min-h-screen md:py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-5 flex items-center justify-between md:mb-8">
          <Link to={createPageUrl("Test")} className="-ml-3 flex min-h-11 items-center rounded-full px-3 text-espresso/60 hover:bg-terracotta/5 hover:text-terracotta md:ml-0 md:min-h-0 md:rounded-none md:px-0 md:hover:bg-transparent"><ArrowLeft className="w-4 h-4 mr-2" />Exit</Link>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 bg-cream rounded-2xl border border-border shadow-sm">
              <div className="w-2 h-2 rounded-full bg-terracotta animate-pulse" />
              <span className="text-sm font-medium text-espresso/70">{Math.floor(totalTime / 60)}:{(totalTime % 60).toString().padStart(2, '0')}</span>
            </div>
            <span className="text-xs text-sage font-medium bg-sage/15 px-3 py-1 rounded-2xl border border-sage/20">Auto-saved</span>
          </div>
        </div>
        {scoringNotice && (
          <div
            id="mbti-scoring-notice"
            role="alert"
            tabIndex={-1}
            className="mb-6 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-espresso outline-none focus:ring-2 focus:ring-gold"
          >
            <p className="font-semibold">No clear type yet</p>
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
        <ProgressBar current={currentIndex} total={displayQuestions.length} answeredCount={answeredCount} />
        <div className="min-h-0 md:flex md:min-h-[400px] md:items-center">
          <AnimatePresence mode="wait">
            <QuestionCard key={currentQuestion.id} question={currentQuestion} currentAnswer={answers[currentQuestion.id] ?? null} onAnswer={handleAnswer} questionNumber={currentIndex + 1} totalQuestions={displayQuestions.length} answeredCount={answeredCount} />
          </AnimatePresence>
        </div>
        <TestNavigation currentIndex={currentIndex} totalQuestions={displayQuestions.length} hasAnswer={answers[currentQuestion.id] !== undefined} answeredCount={answeredCount} onPrevious={() => setCurrentIndex(prev => Math.max(0, prev - 1))} onNext={() => setCurrentIndex(prev => Math.min(displayQuestions.length - 1, prev + 1))} onSkip={findNextQuestion} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      </div>
      <ConfirmDialog />
    </div>
  );
}
