import React, { useState } from 'react';
import { BottomNav, type AppTab } from './components/layout/BottomNav';
import { LanguageModal } from './components/layout/LanguageModal';
import { TopBar } from './components/layout/TopBar';
import { LearnPath } from './components/learn/LearnPath';
import { LessonPlayer } from './components/learn/LessonPlayer';
import { Phrasebook } from './components/phrases/Phrasebook';
import { FlashcardDeck } from './components/practice/FlashcardDeck';
import { PracticeHub } from './components/practice/PracticeHub';
import { ProfileView } from './components/profile/ProfileView';
import { QuizRunner } from './components/quiz/QuizRunner';
import { QuizSummary } from './components/quiz/QuizSummary';
import { AppProvider, useApp } from './context/AppContext';
import { getAllLessons } from './data/languages';
import type { DifficultyTier, Lesson, QuizQuestion, TeachingItem } from './types/curriculum';
import { getPassThreshold } from './utils/quiz';

const AppShell: React.FC = () => {
  const { activeLanguage, addPracticeXp, completeUnitExam, recordBlitz, recordMissed } =
    useApp();
  const [activeTab, setActiveTab] = useState<AppTab>('learn');
  const [languageModalOpen, setLanguageModalOpen] = useState(false);

  const [activeLesson, setActiveLesson] = useState<{
    lesson: Lesson;
    tier: DifficultyTier;
  } | null>(null);
  const [practiceQuiz, setPracticeQuiz] = useState<{
    title: string;
    questions: QuizQuestion[];
    xp: number;
    competitive?: boolean;
    isBlitz?: boolean;
    unitId?: string;
    tier?: DifficultyTier;
    result?: { score: number; total: number; missed: QuizQuestion[]; maxCombo: number };
  } | null>(null);
  const [flashcardItems, setFlashcardItems] = useState<TeachingItem[] | null>(null);

  const allLessons = getAllLessons(activeLanguage);
  const nextLessonForActive = activeLesson
    ? allLessons[allLessons.findIndex((l) => l.id === activeLesson.lesson.id) + 1]
    : undefined;

  return (
    <div className="app-shell">
      <TopBar onOpenLanguageModal={() => setLanguageModalOpen(true)} />

      <main className="main-content">
        {activeTab === 'learn' && (
          <LearnPath
            onStartLesson={(lesson, tier) => setActiveLesson({ lesson, tier })}
            onStartUnitExam={(unit) => {
              if (!unit.checkpointQuiz?.length) return;
              setPracticeQuiz({
                title: `Unit ${unit.order} Mastery Exam`,
                questions: unit.checkpointQuiz,
                xp: 60,
                competitive: true,
                unitId: unit.id,
                tier: unit.tier,
              });
            }}
          />
        )}
        {activeTab === 'practice' && (
          <PracticeHub
            onStartQuiz={(title, questions, xp, opts) =>
              setPracticeQuiz({
                title,
                questions,
                xp,
                competitive: opts?.competitive,
                isBlitz: opts?.isBlitz,
                tier: opts?.tier,
              })
            }
            onStartFlashcards={(items) => setFlashcardItems(items)}
          />
        )}
        {activeTab === 'phrases' && <Phrasebook />}
        {activeTab === 'profile' && <ProfileView />}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <LanguageModal open={languageModalOpen} onClose={() => setLanguageModalOpen(false)} />

      {activeLesson && (
        <LessonPlayer
          key={activeLesson.lesson.id}
          lesson={activeLesson.lesson}
          tier={activeLesson.tier}
          nextLesson={nextLessonForActive}
          onClose={() => setActiveLesson(null)}
          onStartNextLesson={(next) =>
            setActiveLesson({ lesson: next, tier: activeLesson.tier })
          }
        />
      )}

      {practiceQuiz && !practiceQuiz.result && (
        <QuizRunner
          title={practiceQuiz.title}
          questions={practiceQuiz.questions}
          tier={practiceQuiz.tier}
          competitive={practiceQuiz.competitive}
          onClose={() => setPracticeQuiz(null)}
          onComplete={(res) => {
            recordMissed(
              res.missed.map((m) => m.id),
              res.answeredCorrectlyIds
            );
            if (practiceQuiz.unitId) {
              completeUnitExam(
                practiceQuiz.unitId,
                res.score,
                res.total,
                practiceQuiz.xp,
                getPassThreshold(practiceQuiz.tier)
              );
            } else if (practiceQuiz.isBlitz) {
              recordBlitz(res.score, res.maxCombo, practiceQuiz.xp);
            } else {
              addPracticeXp(practiceQuiz.xp);
            }
            setPracticeQuiz({
              ...practiceQuiz,
              result: {
                score: res.score,
                total: res.total,
                missed: res.missed,
                maxCombo: res.maxCombo,
              },
            });
          }}
        />
      )}

      {practiceQuiz?.result && (
        <QuizSummary
          score={practiceQuiz.result.score}
          total={practiceQuiz.result.total}
          xpEarned={practiceQuiz.xp}
          missedQuestions={practiceQuiz.result.missed}
          maxCombo={practiceQuiz.result.maxCombo}
          onRetry={() =>
            setPracticeQuiz({
              title: practiceQuiz.title,
              questions: practiceQuiz.questions,
              xp: practiceQuiz.xp,
              competitive: practiceQuiz.competitive,
              isBlitz: practiceQuiz.isBlitz,
              unitId: practiceQuiz.unitId,
              tier: practiceQuiz.tier,
            })
          }
          onDone={() => setPracticeQuiz(null)}
        />
      )}

      {flashcardItems && (
        <FlashcardDeck items={flashcardItems} onClose={() => setFlashcardItems(null)} />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
