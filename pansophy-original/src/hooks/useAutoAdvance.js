import { useCallback, useEffect, useRef } from 'react';

// Long enough that the selected answer visibly registers before the card
// animates away, short enough that answering never feels like waiting.
export const AUTO_ADVANCE_DELAY_MS = 280;

/**
 * Answering a question advances to the next one on its own — the assessments
 * have no "Next" button. Returned callback is safe to call repeatedly: each
 * call cancels the previously scheduled advance, so changing your mind about
 * an answer within the delay window still only moves forward one question.
 * The last question never auto-advances; the user submits from there.
 */
export default function useAutoAdvance({ currentIndex, totalQuestions, setCurrentIndex }) {
  const timerRef = useRef(null);

  const cancel = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // A pending advance must not fire after the runner unmounts (exiting mid-test,
  // or submitting from the final question).
  useEffect(() => cancel, [cancel]);

  return useCallback(() => {
    cancel();
    if (currentIndex >= totalQuestions - 1) return;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1));
    }, AUTO_ADVANCE_DELAY_MS);
  }, [cancel, currentIndex, totalQuestions, setCurrentIndex]);
}
