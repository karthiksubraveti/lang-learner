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
import type { Lesson, QuizQuestion, TeachingItem } from './types/curriculum';

const AppShell: React.FC = () => {
  const { activeLanguage, addPracticeXp } = useApp();
  const [activeTab, setActiveTab] = useState<AppTab>('learn');
  const [languageModalOpen, setLanguageModalOpen] = useState(false);

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [practiceQuiz, setPracticeQuiz] = useState<{
    title: string;
    questions: QuizQuestion[];
    xp: number;
    result?: { score: number; total: number; missed: QuizQuestion[] };
  } | null>(null);
  const [flashcardItems, setFlashcardItems] = useState<TeachingItem[] | null>(
    null
  );

  const allLessons = getAllLessons(activeLanguage);
  const nextLessonForActive = activeLesson
    ? allLessons[allLessons.findIndex((l) => l.id === activeLesson.id) + 1]
    : undefined;

  return (
    <div className="app-shell">
      <TopBar onOpenLanguageModal={() => setLanguageModalOpen(true)} />

      <main className="main-content">
        {activeTab === 'learn' && (
          <LearnPath onStartLesson={(lesson) => setActiveLesson(lesson)} />
        )}
        {activeTab === 'practice' && (
          <PracticeHub
            onStartQuiz={(title, questions, xp) =>
              setPracticeQuiz({ title, questions, xp })
            }
            onStartFlashcards={(items) => setFlashcardItems(items)}
          />
        )}
        {activeTab === 'phrases' && <Phrasebook />}
        {activeTab === 'profile' && <ProfileView />}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <LanguageModal
        open={languageModalOpen}
        onClose={() => setLanguageModalOpen(false)}
      />

      {activeLesson && (
        <LessonPlayer
          key={activeLesson.id}
          lesson={activeLesson}
          nextLesson={nextLessonForActive}
          onClose={() => setActiveLesson(null)}
          onStartNextLesson={(next) => setActiveLesson(next)}
        />
      )}

      {practiceQuiz && !practiceQuiz.result && (
        <QuizRunner
          title={practiceQuiz.title}
          questions={practiceQuiz.questions}
          onClose={() => setPracticeQuiz(null)}
          onComplete={(score, total, missed) => {
            addPracticeXp(practiceQuiz.xp);
            setPracticeQuiz({
              ...practiceQuiz,
              result: { score, total, missed },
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
          onRetry={() =>
            setPracticeQuiz({
              title: practiceQuiz.title,
              questions: practiceQuiz.questions,
              xp: practiceQuiz.xp,
            })
          }
          onDone={() => setPracticeQuiz(null)}
        />
      )}

      {flashcardItems && (
        <FlashcardDeck
          items={flashcardItems}
          onClose={() => setFlashcardItems(null)}
        />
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
