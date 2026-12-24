import { getAllLessons } from '../data/languages';
import type {
  AudioBuilderQuestion,
  AudioChoiceQuestion,
  DifficultyTier,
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

export function normalizeTypedAnswer(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]।]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getPassThreshold(tier?: DifficultyTier): number {
  if (tier === 'advanced') return 0.8;
  if (tier === 'intermediate') return 0.75;
  return 0.6;
}

export type QuizAnswerPayload =
  | string
  | string[]
  | { tokenIndex: number; optionId: string };

export function checkQuizAnswer(
  question: QuizQuestion,
  answer: QuizAnswerPayload
): boolean {
  if (
    question.type === 'sentence-builder' ||
    question.type === 'audio-builder'
  ) {
    if (!Array.isArray(answer)) return false;
    if (answer.length !== question.correctOrder.length) return false;
    return question.correctOrder.every((word, idx) => answer[idx] === word);
  }
  if (question.type === 'error-correction') {
    if (typeof answer !== 'object' || answer === null || Array.isArray(answer)) {
      return false;
    }
    return (
      answer.tokenIndex === question.errorTokenIndex &&
      answer.optionId === question.correctOptionId
    );
  }
  if (question.type === 'type-answer') {
    if (typeof answer !== 'string') return false;
    const norm = normalizeTypedAnswer(answer);
    if (!norm) return false;
    return question.acceptedAnswers.some(
      (accepted) => normalizeTypedAnswer(accepted) === norm
    );
  }
  return typeof answer === 'string' && answer === question.correctOptionId;
}

export function buildQuickQuiz(
  language: LanguagePack,
  completedLessonIds: string[],
  count = 8,
  tierFilter?: DifficultyTier
): QuizQuestion[] {
  const units = tierFilter
    ? language.units.filter((u) => u.tier === tierFilter)
    : language.units;
  const allLessons = units.flatMap((u) => u.lessons);
  const completedSet = new Set(completedLessonIds);
  const completed = allLessons.filter((l) => completedSet.has(l.id));
  const sourceLessons =
    completed.length > 0 ? completed : allLessons.slice(0, 3);

  const pool = sourceLessons.flatMap((l) => l.quiz);
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
}

export function buildSentenceDrill(
  language: LanguagePack,
  completedLessonIds: string[],
  count = 6,
  tierFilter?: DifficultyTier
): (SentenceBuilderQuestion | AudioBuilderQuestion)[] {
  const units = tierFilter
    ? language.units.filter((u) => u.tier === tierFilter)
    : language.units;
  const allLessons = units.flatMap((u) => u.lessons);
  const completedSet = new Set(completedLessonIds);

  const isBuilder = (
    q: QuizQuestion
  ): q is SentenceBuilderQuestion | AudioBuilderQuestion =>
    q.type === 'sentence-builder' || q.type === 'audio-builder';

  const completedQuestions = allLessons
    .filter((l) => completedSet.has(l.id))
    .flatMap((l) => l.quiz)
    .filter(isBuilder);

  const allQuestions = allLessons.flatMap((l) => l.quiz).filter(isBuilder);
  const pool =
    completedQuestions.length >= 3 ? completedQuestions : allQuestions;
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
}

export function buildListeningDrill(
  language: LanguagePack,
  count = 8,
  tierFilter?: DifficultyTier
): (AudioChoiceQuestion | AudioBuilderQuestion)[] {
  const units = tierFilter
    ? language.units.filter((u) => u.tier === tierFilter)
    : language.units;
  const pool = units
    .flatMap((u) => [...u.lessons.flatMap((l) => l.quiz), ...(u.checkpointQuiz ?? [])])
    .filter(
      (q): q is AudioChoiceQuestion | AudioBuilderQuestion =>
        q.type === 'audio-choice' || q.type === 'audio-builder'
    );
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
}

export function buildWeakSpotsQuiz(
  language: LanguagePack,
  missedQuestionIds: string[],
  count = 10
): QuizQuestion[] {
  const missedSet = new Set(missedQuestionIds);
  const allQuestions = [
    ...getAllLessons(language).flatMap((l) => l.quiz),
    ...language.units.flatMap((u) => u.checkpointQuiz ?? []),
  ];
  const pool = allQuestions.filter((q) => missedSet.has(q.id));
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
}

export function buildCompetitiveBlitz(
  language: LanguagePack,
  count = 12
): QuizQuestion[] {
  const byTier = (tier: DifficultyTier) =>
    language.units
      .filter((u) => u.tier === tier)
      .flatMap((u) => [...u.lessons.flatMap((l) => l.quiz), ...(u.checkpointQuiz ?? [])]);

  const beg = shuffleArray(byTier('beginner')).slice(0, 4);
  const mid = shuffleArray(byTier('intermediate')).slice(0, 4);
  const adv = shuffleArray(byTier('advanced')).slice(0, 4);
  const combined = [...beg, ...mid, ...adv];
  if (combined.length < count) {
    const rest = shuffleArray(
      language.units.flatMap((u) => u.lessons.flatMap((l) => l.quiz))
    );
    for (const q of rest) {
      if (combined.length >= count) break;
      if (!combined.some((c) => c.id === q.id)) combined.push(q);
    }
  }
  return combined.slice(0, count);
}
