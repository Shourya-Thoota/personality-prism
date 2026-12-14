import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Lightbulb } from "lucide-react";
import AnswerScale from "./AnswerScale";
import useMobileQuestionFocus from "@/hooks/useMobileQuestionFocus";

import { dimensionExplanations, getQuestionInsight } from "./QuestionExplanations";

export default function QuestionCard({ question, currentAnswer, onAnswer, questionNumber, totalQuestions, answeredCount }) {
  const [showFeedback, setShowFeedback] = useState(false);
  const [questionTime, setQuestionTime] = useState(0);
  const questionHeadingId = `question-${question.id}-heading`;
  const questionRef = useMobileQuestionFocus(question.id);
  const completionPercentage = Math.round((answeredCount / totalQuestions) * 100);

  useEffect(() => {
    setQuestionTime(0);
    const interval = setInterval(() => {
      setQuestionTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [question.id]);

  const handleAnswer = (value) => {
    onAnswer(value);
    setShowFeedback(true);
    setTimeout(() => setShowFeedback(false), 3000);
  };

  return (
    <motion.div
      ref={questionRef}
      key={question.id}
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="mx-auto w-full max-w-3xl rounded-[2rem] border border-espresso/10 bg-card/90 px-5 py-6 shadow-[0_18px_45px_-36px_rgba(58,46,39,0.5)] md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none"
    >
      <div className="mb-8 md:hidden">
        <div className="mb-3 flex items-center justify-between gap-4">
          <span className="text-sm font-semibold text-espresso">
            Question {questionNumber} of {totalQuestions}
          </span>
          <span className="text-xs font-medium text-espresso/60">
            {completionPercentage}% complete
          </span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-espresso/10"
          role="progressbar"
          aria-label="Assessment completion"
          aria-valuemin={0}
          aria-valuemax={totalQuestions}
          aria-valuenow={answeredCount}
          aria-valuetext={`${answeredCount} of ${totalQuestions} questions answered`}
        >
          <div
            className="h-full rounded-full bg-terracotta"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      <div className="mb-8 hidden items-center justify-center gap-4 md:flex">
        <span className="text-sm font-medium text-espresso/40">Question</span>
        <span className="px-3 py-1 rounded-full bg-terracotta/10 text-terracotta font-semibold text-sm">
          {questionNumber} of {totalQuestions}
        </span>
        <div className="flex items-center gap-1 text-sm text-espresso/50">
          <Clock className="w-4 h-4" />
          <span>{Math.floor(questionTime / 60)}:{(questionTime % 60).toString().padStart(2, '0')}</span>
        </div>
      </div>

      <h2 id={questionHeadingId} tabIndex={-1} className="mb-8 scroll-mt-4 px-1 text-center font-heading text-[1.65rem] font-semibold leading-snug text-espresso outline-none md:mb-10 md:px-0 md:text-3xl md:leading-relaxed">
        {question.text}
      </h2>

      <div className="space-y-3">
        <AnswerScale
          value={currentAnswer}
          onChange={handleAnswer}
          labelledBy={questionHeadingId}
          name={`question-${question.id}`}
        />

        <AnimatePresence>
          {showFeedback && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              className="mt-6 hidden overflow-hidden md:block"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-terracotta/5 border border-terracotta/20 rounded-2xl p-4 flex gap-3"
              >
                <Lightbulb className="w-5 h-5 text-terracotta flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-espresso font-semibold mb-1">Quick Insight</p>
                  <p className="text-sm text-espresso/70">
                    {dimensionExplanations[question.dimension]?.shortDesc}
                  </p>
                  <p className="text-xs text-espresso/60 mt-1">
                    {getQuestionInsight(question.dimension, currentAnswer)}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
