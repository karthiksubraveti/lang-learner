import type { QuizMedal, UserProgress, UserSettings } from '../types/curriculum';

const STORAGE_KEY = 'vakya_progress_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  showTransliteration: true,
  showPhonetics: true,
  slowAudio: false,
};

export function createDefaultProgress(): UserProgress {
  return {
    activeLanguageId: 'sanskrit',
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    lessons: {},
    masteredItemIds: [],
    missedQuestionIds: [],
    unitExams: {},
    blitzHighScore: 0,
    bestCombo: 0,
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

export function computeUpdatedStreak(
  currentStreak: number,
  lastActiveDate: string | null,
  todayKey: string = getLocalDateKey()
): number {
  if (!lastActiveDate) return 1;
  if (lastActiveDate === todayKey) return Math.max(1, currentStreak);
  const yesterdayKey = getPreviousDateKey(todayKey);
  if (lastActiveDate === yesterdayKey) return currentStreak + 1;
  return 1;
}

export function computeQuizMedal(pct: number): QuizMedal {
  if (pct >= 100) return 'platinum';
  if (pct >= 90) return 'gold';
  if (pct >= 75) return 'silver';
  if (pct >= 60) return 'bronze';
  return 'none';
}

const MEDAL_RANK: Record<QuizMedal, number> = {
  none: 0,
  bronze: 1,
  silver: 2,
  gold: 3,
  platinum: 4,
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDefaultProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...createDefaultProgress(),
      ...parsed,
      lessons: parsed.lessons ?? {},
      masteredItemIds: Array.isArray(parsed.masteredItemIds)
        ? parsed.masteredItemIds
        : [],
      missedQuestionIds: Array.isArray(parsed.missedQuestionIds)
        ? parsed.missedQuestionIds
        : [],
      unitExams: parsed.unitExams ?? {},
      blitzHighScore: typeof parsed.blitzHighScore === 'number' ? parsed.blitzHighScore : 0,
      bestCombo: typeof parsed.bestCombo === 'number' ? parsed.bestCombo : 0,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function recordLessonCompletion(
  progress: UserProgress,
  lessonId: string,
  score: number,
  totalQuestions: number,
  xpReward: number,
  itemIds: string[] = [],
  todayKey: string = getLocalDateKey(),
  passThreshold = 0.6,
  maxCombo = 0
): UserProgress {
  const existing = progress.lessons[lessonId];
  const accuracy = totalQuestions > 0 ? score / totalQuestions : 0;
  const passed = accuracy >= passThreshold;
  const earnedXp = passed
    ? xpReward
    : Math.max(5, Math.round(xpReward * accuracy));

  const nextMastered = new Set(progress.masteredItemIds);
  if (passed) {
    for (const id of itemIds) nextMastered.add(id);
  }

  return {
    ...progress,
    xp: progress.xp + earnedXp,
    streak: computeUpdatedStreak(progress.streak, progress.lastActiveDate, todayKey),
    lastActiveDate: todayKey,
    bestCombo: Math.max(progress.bestCombo ?? 0, maxCombo),
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        completed: existing?.completed || passed,
        bestScore: Math.max(existing?.bestScore ?? 0, score),
        totalQuestions,
        attempts: (existing?.attempts ?? 0) + 1,
        lastCompletedAt: new Date().toISOString(),
      },
    },
    masteredItemIds: Array.from(nextMastered),
  };
}

export function recordMissedQuestions(
  progress: UserProgress,
  missedIds: string[],
  masteredIds: string[] = []
): UserProgress {
  const next = new Set(progress.missedQuestionIds ?? []);
  for (const id of masteredIds) next.delete(id);
  for (const id of missedIds) next.add(id);
  return {
    ...progress,
    missedQuestionIds: Array.from(next),
  };
}

export function recordUnitExam(
  progress: UserProgress,
  unitId: string,
  score: number,
  total: number,
  xpReward: number,
  todayKey: string = getLocalDateKey(),
  passThreshold = 0.75
): UserProgress {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = total > 0 && score / total >= passThreshold;
  const newMedal = computeQuizMedal(pct);
  const existing = progress.unitExams?.[unitId];
  const bestMedal =
    existing && MEDAL_RANK[existing.medal] > MEDAL_RANK[newMedal]
      ? existing.medal
      : newMedal;

  return {
    ...progress,
    xp: progress.xp + (passed ? xpReward : Math.max(10, Math.round((xpReward * pct) / 100))),
    streak: computeUpdatedStreak(progress.streak, progress.lastActiveDate, todayKey),
    lastActiveDate: todayKey,
    unitExams: {
      ...(progress.unitExams ?? {}),
      [unitId]: {
        passed: Boolean(existing?.passed || passed),
        bestScore: Math.max(existing?.bestScore ?? 0, score),
        total,
        medal: bestMedal,
      },
    },
  };
}

export function recordBlitzScore(
  progress: UserProgress,
  score: number,
  bestCombo: number,
  xpEarned: number,
  todayKey: string = getLocalDateKey()
): UserProgress {
  return {
    ...progress,
    xp: progress.xp + xpEarned,
    streak: computeUpdatedStreak(progress.streak, progress.lastActiveDate, todayKey),
    lastActiveDate: todayKey,
    blitzHighScore: Math.max(progress.blitzHighScore ?? 0, score),
    bestCombo: Math.max(progress.bestCombo ?? 0, bestCombo),
  };
}

export function recordPracticeXp(
  progress: UserProgress,
  xpEarned: number,
  todayKey: string = getLocalDateKey()
): UserProgress {
  return {
    ...progress,
    xp: progress.xp + xpEarned,
    streak: computeUpdatedStreak(progress.streak, progress.lastActiveDate, todayKey),
    lastActiveDate: todayKey,
  };
}

export function toggleMasteredItem(
  progress: UserProgress,
  itemId: string
): UserProgress {
  const exists = progress.masteredItemIds.includes(itemId);
  return {
    ...progress,
    masteredItemIds: exists
      ? progress.masteredItemIds.filter((id) => id !== itemId)
      : [...progress.masteredItemIds, itemId],
  };
}
