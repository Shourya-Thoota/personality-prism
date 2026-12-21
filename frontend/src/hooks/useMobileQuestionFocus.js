import { useEffect, useRef } from 'react';

const MOBILE_TEST_QUERY = '(max-width: 767px)';

function isMobileTestViewport() {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia(MOBILE_TEST_QUERY).matches;
  }
  return window.innerWidth < 768;
}

export default function useMobileQuestionFocus(questionId) {
  const questionRef = useRef(null);

  useEffect(() => {
    if (!isMobileTestViewport()) return undefined;

    const frame = window.requestAnimationFrame(() => {
      const question = questionRef.current;
      question?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
      question?.querySelector('h2')?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [questionId]);

  return questionRef;
}
