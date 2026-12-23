import { getAllLessons } from '../data/languages';
import type {
  LanguagePack,
  QuizQuestion,
  SentenceBuilderQuestion,
} from '../types/curriculum';

export function shuffleArray<T>(
  items: T[],
  rng: () => number = Math.random
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function checkQuizAnswer(
  question: QuizQuestion,
  answer: string | string[]
): boolean {
  if (question.type === 'sentence-builder') {
    if (!Array.isArray(answer)) return false;
    if (answer.length !== question.correctOrder.length) return false;
    return question.correctOrder.every((word, idx) => answer[idx] === word);
  }
  return typeof answer === 'string' && answer === question.correctOptionId;
}

export function buildQuickQuiz(
  language: LanguagePack,
  completedLessonIds: string[],
  count = 8
): QuizQuestion[] {
  const allLessons = getAllLessons(language);
  const completedSet = new Set(completedLessonIds);
  const sourceLessons =
    completedLessonIds.length > 0
      ? allLessons.filter((l) => completedSet.has(l.id))
      : allLessons.slice(0, 2);

  const pool = sourceLessons.flatMap((l) => l.quiz);
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
}

export function buildSentenceDrill(
  language: LanguagePack,
  completedLessonIds: string[],
  count = 6
): SentenceBuilderQuestion[] {
  const allLessons = getAllLessons(language);
  const completedSet = new Set(completedLessonIds);

  const completedQuestions = allLessons
    .filter((l) => completedSet.has(l.id))
    .flatMap((l) => l.quiz)
    .filter((q): q is SentenceBuilderQuestion => q.type === 'sentence-builder');

  const allQuestions = allLessons
    .flatMap((l) => l.quiz)
    .filter((q): q is SentenceBuilderQuestion => q.type === 'sentence-builder');

  const pool =
    completedQuestions.length >= 3 ? completedQuestions : allQuestions;
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
}
