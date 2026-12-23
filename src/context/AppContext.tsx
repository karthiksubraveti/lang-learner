import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGES, getLanguageById } from '../data/languages';
import type { LanguagePack, UserProgress, UserSettings } from '../types/curriculum';
import {
  createDefaultProgress,
  loadProgress,
  recordLessonCompletion,
  recordPracticeXp,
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
    itemIds?: string[]
  ) => void;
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
    completeLesson: (lessonId, score, totalQuestions, xpReward, itemIds = []) => {
      setProgress((prev) =>
        recordLessonCompletion(prev, lessonId, score, totalQuestions, xpReward, itemIds)
      );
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
