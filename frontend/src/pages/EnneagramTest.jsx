import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { selectEnneagramQuestions } from "@/components/test/enneagramQuestionsData";
import GenericQuestionCard from "@/components/test/GenericQuestionCard";
import TestNavigation from "@/components/test/TestNavigation";
import TestIntroScreen from "@/components/test/TestIntroScreen";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Star, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { saveResult } from '@/lib/results';
import { saveTypesFirebase } from "@/lib/profileTypes";
import useTestExitGuard from "@/hooks/useTestExitGuard";
import usePaywall from "@/hooks/usePaywall";
import PaywallGate from "@/components/PaywallGate";
import { userStorage, userSession } from "@/utils/userStorage";
import { setJustCompletedFramework } from "@/utils/aiCoachActive";
import { scoreEnneagramAssessment } from "@/utils/assessmentScoring";
import useAssessmentProgress, { savedAssessmentQuestions } from "@/hooks/useAssessmentProgress";

const STORAGE_KEY = 'enneagram_test_progress';

const enneagramTypeNames = {
  1: "The Reformer", 2: "The Helper", 3: "The Achiever",
  4: "The Individualist", 5: "The Investigator", 6: "The Loyalist",
  7: "The Enthusiast", 8: "The Challenger", 9: "The Peacemaker"
};

export default function EnneagramTest() {
  const navigate = useNavigate();
  const { hasPaid, loading: paywallLoading, user } = usePaywall();
  const [testStarted, setTestStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const [scoringNotice, setScoringNotice] = useState('');
  const { ConfirmDialog } = useTestExitGuard(testStarted);

  // Fresh 60 questions each session
  const displayQuestions = useMemo(() => savedAssessmentQuestions(STORAGE_KEY, selectEnneagramQuestions()), []);
  const clearProgress = useAssessmentProgress({ storageKey: STORAGE_KEY, questions: displayQuestions, answers, currentIndex, testStarted, setAnswers, setCurrentIndex, setTestStarted });

  useEffect(() => {
    if (!testStarted) return;
    const interval = setInterval(() => setTotalTime(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [testStarted]);

  useEffect(() => {
    if (scoringNotice) document.getElementById('enneagram-scoring-notice')?.focus();
  }, [scoringNotice]);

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

  const calculateResults = () => scoreEnneagramAssessment(displayQuestions, answers, enneagramTypeNames);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const results = calculateResults();
    if (results.is_inconclusive) {
      const tied = results.confidence.tied_types.map((type) => `Type ${type}`).join(', ');
      setScoringNotice(`Your highest normalized scores are tied across ${tied}. We will not label the first type in the list as your result. Review any Neutral or uncertain responses, then submit again.`);
      setIsSubmitting(false);
      return;
    }
    const withDate = { ...results, id: Date.now().toString(), completed_at: new Date().toISOString() };
    userSession.setItem('enneagram_results', JSON.stringify(withDate));
    // Save to DB (cloud) + userStorage fallback
    try {
      await saveResult({
        framework: 'enneagram',
        primary_type_id: results.dominant_type === undefined || results.dominant_type === null
          ? null
          : String(results.dominant_type),
        primary_type_name: results.type_name || null,
        scores: results.type_scores,
        percentages: results.percentages,
        completed_at: withDate.completed_at,
      });
    } catch {
      // fallback to user-scoped localStorage
      const history = JSON.parse(userStorage.getItem('enneagram_history') || '[]');
      history.unshift(withDate);
      userStorage.setItem('enneagram_history', JSON.stringify(history.slice(0, 50)));
    }
    // Auto-save Enneagram type to UserProfile
    try {
      const newEntry = { id: Date.now(), system: 'enneagram', value: String(results.dominant_type) };
      // Best-effort: a failed type save must not block the result screen.
      await saveTypesFirebase({ merge_system: 'enneagram', saved_types: [newEntry] });
    } catch {}
    clearProgress();
    setJustCompletedFramework('enneagram');
    navigate(createPageUrl('EnneagramResults'));
  };

  const startTest = () => { clearProgress(); setTestStarted(true); setAnswers({}); setCurrentIndex(0); setScoringNotice(''); };
  const answeredCount = Object.keys(answers).length;
  const currentQuestion = displayQuestions[currentIndex];

  if (!hasPaid || paywallLoading) {
    return <PaywallGate hasPaid={hasPaid} loading={paywallLoading} user={user} featureName="Nine Motivation Patterns" backTo={createPageUrl("Test")} backLabel="All Tests" />;
  }

  if (!testStarted) {
    return (
      <TestIntroScreen
        icon={Star}
        title="Nine Motivation Patterns"
        subtitle="Educational self-reflection · nine motivation patterns"
        description="Answer 60 questions to uncover your Enneagram type. Questions are randomly selected from a pool of 100 and rotate each session."
        infoBoxTitle="Before you start:"
        infoBoxContent={
          <ul className="space-y-3 text-espresso/70">
            {["Answer based on your lifelong patterns, not recent moods", "Think about how you were as a young adult", "There are no better or worse types—all are equally valid", "Questions rotate each time for more reliable results"].map((tip, i) => (
              <li key={i} className="flex items-start gap-3"><Sparkles className="w-5 h-5 text-terracotta flex-shrink-0 mt-0.5" /><span>{tip}</span></li>
            ))}
          </ul>
        }
        tags={['Nine motivation patterns', 'Educational use only']}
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
            id="enneagram-scoring-notice"
            role="alert"
            tabIndex={-1}
            className="mb-6 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-espresso outline-none focus:ring-2 focus:ring-gold"
          >
            <p className="font-semibold">No clear Enneagram type yet</p>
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

        {/* Progress bar */}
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
