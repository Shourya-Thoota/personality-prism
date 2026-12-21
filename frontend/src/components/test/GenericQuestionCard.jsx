import React, { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import AnswerScale, { DEFAULT_ANSWER_OPTIONS } from "./AnswerScale";
import useMobileQuestionFocus from "@/hooks/useMobileQuestionFocus";

export const answerOptions = DEFAULT_ANSWER_OPTIONS;

export default function GenericQuestionCard({ question, currentAnswer, onAnswer, questionNumber, totalQuestions, answeredCount }) {
  const [questionTime, setQuestionTime] = useState(0);
  const questionHeadingId = `question-${question.id}-heading`;
  const questionRef = useMobileQuestionFocus(question.id);
  const completionPercentage = Math.round((answeredCount / totalQuestions) * 100);

  useEffect(() => {
    setQuestionTime(0);
    const interval = setInterval(() => setQuestionTime(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [question.id]);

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

      {/* Constrained and balanced rather than filling the card's full width —
          long question text was wrapping into a ragged, crowded block that
          read as off-centre even though it was technically centred. */}
      <h2
        id={questionHeadingId}
        tabIndex={-1}
        style={{ textWrap: 'balance' }}
        className="mx-auto mb-10 max-w-[22ch] scroll-mt-4 px-2 text-center font-heading text-[1.6rem] font-semibold leading-[1.35] tracking-[-0.01em] text-espresso outline-none sm:max-w-[30ch] md:mb-14 md:max-w-[34ch] md:text-[2rem] md:leading-[1.3]"
      >
        {question.text}
      </h2>

      <AnswerScale
        value={currentAnswer}
        onChange={onAnswer}
        labelledBy={questionHeadingId}
        name={`question-${question.id}`}
      />
    </motion.div>
  );
}
