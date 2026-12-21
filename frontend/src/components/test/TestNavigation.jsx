import React, { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { ChevronLeft, Send, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// How long a guidance notice stays before the runner can carry on.
export const NAVIGATION_NOTICE_MS = 4000;

export default function TestNavigation({
  currentIndex,
  totalQuestions,
  hasAnswer,
  answeredCount,
  onPrevious,
  onSubmit,
  isSubmitting,
  onSkip
}) {
  const [notice, setNotice] = useState('');
  const noticeTimer = useRef(null);
  const pressedRef = useRef(false);
  const isFirstQuestion = currentIndex === 0;
  const isLastQuestion = currentIndex === totalQuestions - 1;
  const unansweredCount = Math.max(0, totalQuestions - answeredCount);
  const canSubmit = unansweredCount === 0;

  const clearNotice = () => {
    if (noticeTimer.current) {
      clearTimeout(noticeTimer.current);
      noticeTimer.current = null;
    }
    setNotice('');
  };

  const showNotice = (message) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = setTimeout(() => {
      noticeTimer.current = null;
      setNotice('');
    }, NAVIGATION_NOTICE_MS);
  };

  useEffect(() => () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
  }, []);

  useEffect(() => {
    if (isSubmitting) return;
    pressedRef.current = false;
  }, [isSubmitting]);

  // Selecting an answer resolves the guidance, so a stale "select an answer"
  // message can never sit under a question that is already answered.
  useEffect(() => {
    if (hasAnswer) clearNotice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasAnswer]);

  const handleSubmit = () => {
    if (pressedRef.current || isSubmitting) return;

    // The final question must hold an answer before the assessment is scored.
    if (!hasAnswer) {
      showNotice('Select an answer on this question to finish.');
      return;
    }

    // A skipped earlier question must not block the runner: take them to the
    // first unanswered question instead of refusing to finish.
    if (!canSubmit) {
      const moved = typeof onSkip === 'function';
      if (moved) onSkip();
      showNotice(moved
        ? (unansweredCount === 1
          ? 'One question still needs an answer. We moved you to it.'
          : `${unansweredCount} questions still need an answer. We moved you to the first one.`)
        : 'Please answer every question before finishing.');
      return;
    }

    pressedRef.current = true;
    clearNotice();
    onSubmit();
  };

  const submitButton = (
    <Button
      onClick={handleSubmit}
      disabled={isSubmitting}
      aria-describedby={notice ? 'test-navigation-notice' : undefined}
      className="min-h-12 w-full rounded-full bg-espresso px-2 text-sm font-semibold text-cream shadow-sm hover:bg-espresso/90"
    >
      {isSubmitting ? (
        <>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="h-5 w-5 rounded-full border-2 border-cream border-t-transparent"
          />
          Calculating...
        </>
      ) : (
        <>
          See Results
          <Send className="ml-2 h-5 w-5" />
        </>
      )}
    </Button>
  );

  return (
    <div className="mx-auto mt-8 max-w-3xl pb-4 md:mt-12 md:pb-0">
      <AnimatePresence>
        {notice && (
          <motion.div
            id="test-navigation-notice"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mb-4 flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600"
            role="alert"
          >
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {notice}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Answering advances on its own (see useAutoAdvance) — there is no Next
          button. Back stays so a previous answer can be revisited, and the
          final question always shows its submit action. */}
      <div className={`grid gap-3 md:hidden ${isLastQuestion ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <Button
          variant="ghost"
          onClick={onPrevious}
          disabled={isFirstQuestion}
          className="min-h-12 w-full rounded-full border border-espresso/10 bg-card text-espresso/70 hover:bg-card hover:text-espresso"
        >
          <ChevronLeft className="mr-1 h-5 w-5" />
          Back
        </Button>

        {isLastQuestion && submitButton}

        {!isLastQuestion && !hasAnswer && (
          <Button
            onClick={onSkip}
            variant="ghost"
            className="min-h-11 w-full rounded-full text-espresso/60 hover:bg-terracotta/5 hover:text-espresso"
          >
            Skip for now
          </Button>
        )}
      </div>

      <div className="hidden items-center justify-between md:flex">
        <Button
          variant="ghost"
          onClick={onPrevious}
          disabled={isFirstQuestion}
          className="text-espresso/50 hover:text-espresso"
        >
          <ChevronLeft className="w-5 h-5 mr-1" />
          Previous
        </Button>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(7, totalQuestions) }, (_, i) => {
              let index;
              if (totalQuestions <= 7) {
                index = i;
              } else if (currentIndex < 3) {
                index = i;
              } else if (currentIndex > totalQuestions - 4) {
                index = totalQuestions - 7 + i;
              } else {
                index = currentIndex - 3 + i;
              }

              return (
                <motion.div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                    index === currentIndex
                      ? 'bg-terracotta w-4'
                      : 'bg-border'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {!isLastQuestion ? (
          <div className="flex min-w-[120px] justify-end gap-2">
            {!hasAnswer && (
              <Button
                onClick={onSkip}
                variant="ghost"
                className="text-espresso/50 hover:text-espresso"
              >
                Skip for now
              </Button>
            )}
          </div>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-terracotta hover:bg-terracotta/90 text-cream shadow-sm rounded-full font-semibold"
          >
            {isSubmitting ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-cream border-t-transparent rounded-full mr-2"
                />
                Calculating...
              </>
            ) : (
              <>
                See Results
                <Send className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
