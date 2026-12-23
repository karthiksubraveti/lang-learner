import type { UserProgress, UserSettings } from '../types/curriculum';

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
  todayKey: string = getLocalDateKey()
): UserProgress {
  const existing = progress.lessons[lessonId];
  const accuracy = totalQuestions > 0 ? score / totalQuestions : 0;
  const passed = accuracy >= 0.6;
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
