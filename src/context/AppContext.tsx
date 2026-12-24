import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGES, getLanguageById } from '../data/languages';
import type { LanguagePack, UserProgress, UserSettings } from '../types/curriculum';
import {
  createDefaultProgress,
  loadProgress,
  recordBlitzScore,
  recordLessonCompletion,
  recordMissedQuestions,
  recordPracticeXp,
  recordUnitExam,
  saveProgress,
  toggleMasteredItem,
} from '../utils/storage';

interface AppContextValue {
  activeLanguage: LanguagePack;
  allLanguages: LanguagePack[];
  progress: UserProgress;
  settings: UserSettings;
  setActiveLanguage: (languageId: string) => void;
  completeLesson: (
    lessonId: string,
    score: number,
    totalQuestions: number,
    xpReward: number,
    itemIds?: string[],
    passThreshold?: number,
    maxCombo?: number
  ) => void;
  recordMissed: (missedIds: string[], masteredIds?: string[]) => void;
  completeUnitExam: (
    unitId: string,
    score: number,
    total: number,
    xpReward: number,
    passThreshold?: number
  ) => void;
  recordBlitz: (score: number, bestCombo: number, xpEarned: number) => void;
  addPracticeXp: (xpEarned: number) => void;
  toggleMastered: (itemId: string) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  resetProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const activeLanguage = useMemo(
    () => getLanguageById(progress.activeLanguageId),
    [progress.activeLanguageId]
  );

  const value: AppContextValue = {
    activeLanguage,
    allLanguages: LANGUAGES,
    progress,
    settings: progress.settings,
    setActiveLanguage: (languageId) => {
      const target = getLanguageById(languageId);
      if (target.status !== 'active') return;
      setProgress((prev) => ({ ...prev, activeLanguageId: target.id }));
    },
    completeLesson: (
      lessonId,
      score,
      totalQuestions,
      xpReward,
      itemIds = [],
      passThreshold = 0.6,
      maxCombo = 0
    ) => {
      setProgress((prev) =>
        recordLessonCompletion(
          prev,
          lessonId,
          score,
          totalQuestions,
          xpReward,
          itemIds,
          undefined,
          passThreshold,
          maxCombo
        )
      );
    },
    recordMissed: (missedIds, masteredIds = []) => {
      setProgress((prev) => recordMissedQuestions(prev, missedIds, masteredIds));
    },
    completeUnitExam: (unitId, score, total, xpReward, passThreshold = 0.75) => {
      setProgress((prev) =>
        recordUnitExam(prev, unitId, score, total, xpReward, undefined, passThreshold)
      );
    },
    recordBlitz: (score, bestCombo, xpEarned) => {
      setProgress((prev) => recordBlitzScore(prev, score, bestCombo, xpEarned));
    },
    addPracticeXp: (xpEarned) => {
      setProgress((prev) => recordPracticeXp(prev, xpEarned));
    },
    toggleMastered: (itemId) => {
      setProgress((prev) => toggleMasteredItem(prev, itemId));
    },
    updateSettings: (partial) => {
      setProgress((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
    },
    resetProgress: () => {
      const fresh = createDefaultProgress();
      setProgress(fresh);
      saveProgress(fresh);
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
