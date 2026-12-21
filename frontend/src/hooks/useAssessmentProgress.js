import { useEffect, useRef } from 'react';
import { userStorage } from '../utils/userStorage.js';

export function readAssessmentProgress(storageKey) {
  try {
    const raw = userStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function savedAssessmentQuestions(storageKey, fallbackQuestions) {
  const saved = readAssessmentProgress(storageKey);
  return Array.isArray(saved?.questions) && saved.questions.length
    ? saved.questions
    : fallbackQuestions;
}

/** Persist a test locally so every assessment can safely resume after refresh. */
export default function useAssessmentProgress({
  storageKey,
  questions,
  answers,
  currentIndex,
  testStarted,
  setAnswers,
  setCurrentIndex,
  setTestStarted,
}) {
  const restored = useRef(false);

  useEffect(() => {
    const saved = readAssessmentProgress(storageKey);
    if (saved?.started) {
      setAnswers(saved.answers || {});
      setCurrentIndex(Math.min(Number(saved.currentIndex) || 0, Math.max(questions.length - 1, 0)));
      setTestStarted(true);
    }
    restored.current = true;
  }, [questions.length, setAnswers, setCurrentIndex, setTestStarted, storageKey]);

  useEffect(() => {
    if (!restored.current || !testStarted || !questions.length) return;
    userStorage.setItem(storageKey, JSON.stringify({
      answers,
      currentIndex,
      questions,
      started: true,
      updatedAt: new Date().toISOString(),
    }));
  }, [answers, currentIndex, questions, storageKey, testStarted]);

  return () => userStorage.removeItem(storageKey);
}
