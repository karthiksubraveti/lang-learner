import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Flame, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DifficultyTier, Lesson, QuizQuestion } from '../../types/curriculum';
import { getPassThreshold } from '../../utils/quiz';
import { ProgressBar } from '../common/ProgressBar';
import { QuizRunner, type QuizCompletionResult } from '../quiz/QuizRunner';
import { QuizSummary } from '../quiz/QuizSummary';
import { DialogueCard } from './DialogueCard';
import { GrammarCard } from './GrammarCard';
import { TeachingCard } from './TeachingCard';

interface LessonPlayerProps {
  lesson: Lesson;
  tier?: DifficultyTier;
  nextLesson?: Lesson;
  onClose: () => void;
  onStartNextLesson: (lesson: Lesson) => void;
}

type StepItem =
  | { kind: 'item'; index: number }
  | { kind: 'grammar' }
  | { kind: 'dialogue' }
  | { kind: 'ready' };

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  tier = 'beginner',
  nextLesson,
  onClose,
  onStartNextLesson,
}) => {
  const { settings, updateSettings, completeLesson, recordMissed } = useApp();
  const [stepIdx, setStepIdx] = useState(0);
  const [phase, setPhase] = useState<'learn' | 'quiz' | 'summary'>('learn');
  const [competitive, setCompetitive] = useState(tier !== 'beginner');
  const [quizResult, setQuizResult] = useState<{
    score: number;
    total: number;
    missed: QuizQuestion[];
    maxCombo: number;
  } | null>(null);

  const steps: StepItem[] = useMemo(() => {
    const list: StepItem[] = lesson.items.map((_, index) => ({
      kind: 'item',
      index,
    }));
    if (lesson.grammarNote) list.push({ kind: 'grammar' });
    if (lesson.dialogue && lesson.dialogue.length > 0) {
      list.push({ kind: 'dialogue' });
    }
    list.push({ kind: 'ready' });
    return list;
  }, [lesson]);

  const currentStep = steps[stepIdx];

  const handleQuizComplete = (res: QuizCompletionResult) => {
    const threshold = getPassThreshold(tier);
    completeLesson(
      lesson.id,
      res.score,
      res.total,
      lesson.xpReward,
      lesson.items.map((i) => i.id),
      threshold,
      res.maxCombo
    );
    recordMissed(
      res.missed.map((m) => m.id),
      res.answeredCorrectlyIds
    );
    setQuizResult({
      score: res.score,
      total: res.total,
      missed: res.missed,
      maxCombo: res.maxCombo,
    });
    setPhase('summary');
  };

  if (phase === 'quiz') {
    return (
      <QuizRunner
        title={`Quiz: ${lesson.title}`}
        questions={lesson.quiz}
        tier={tier}
        competitive={competitive}
        onClose={onClose}
        onComplete={handleQuizComplete}
      />
    );
  }

  if (phase === 'summary' && quizResult) {
    return (
      <QuizSummary
        score={quizResult.score}
        total={quizResult.total}
        xpEarned={lesson.xpReward}
        missedQuestions={quizResult.missed}
        maxCombo={quizResult.maxCombo}
        nextLesson={nextLesson}
        onRetry={() => {
          setQuizResult(null);
          setPhase('quiz');
        }}
        onNextLesson={(next) => onStartNextLesson(next)}
        onDone={onClose}
      />
    );
  }

  return (
    <div className="overlay-screen">
      <div className="overlay-header">
        <button type="button" onClick={onClose} style={{ padding: 6 }} aria-label="Close lesson">
          <X size={22} />
        </button>
        <div style={{ flex: 1 }}>
          <ProgressBar value={stepIdx + 1} max={steps.length} height={8} />
        </div>
        <button
          type="button"
          className={`chip ${settings.showTransliteration ? 'primary' : ''}`}
          onClick={() => updateSettings({ showTransliteration: !settings.showTransliteration })}
          style={{ minHeight: 32 }}
        >
          IAST
        </button>
      </div>

      <div className="overlay-body">
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
          {lesson.title} · Step {stepIdx + 1} of {steps.length}
        </div>

        {currentStep.kind === 'item' && <TeachingCard item={lesson.items[currentStep.index]} />}

        {currentStep.kind === 'grammar' && lesson.grammarNote && (
          <GrammarCard note={lesson.grammarNote} />
        )}

        {currentStep.kind === 'dialogue' && lesson.dialogue && (
          <DialogueCard lines={lesson.dialogue} />
        )}

        {currentStep.kind === 'ready' && (
          <div className="card" style={{ padding: 24, textAlign: 'center' }}>
            <CheckCircle2 size={44} color="var(--success)" style={{ margin: '0 auto 10px' }} />
            <h2 style={{ margin: '0 0 8px', fontSize: 22 }}>Ready for the Quiz?</h2>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--muted)' }}>
              You’ve covered {lesson.items.length} items. Score{' '}
              <strong>{Math.round(getPassThreshold(tier) * 100)}%</strong>+ on{' '}
              {lesson.quiz.length} questions to earn <strong>+{lesson.xpReward} XP</strong>.
            </p>
            <button
              type="button"
              onClick={() => setCompetitive((c) => !c)}
              className={`chip ${competitive ? 'primary' : ''}`}
              style={{ minHeight: 38, margin: '0 auto' }}
            >
              <Flame size={15} />
              <span>Competitive Mode (3 Hearts · 20s Timer): {competitive ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        )}
      </div>

      <div className="overlay-footer" style={{ display: 'flex', gap: 10 }}>
        {stepIdx > 0 && (
          <button type="button" className="btn btn-secondary" onClick={() => setStepIdx((i) => i - 1)}>
            Back
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary"
          style={{ flex: 1 }}
          onClick={() => {
            if (stepIdx < steps.length - 1) {
              setStepIdx((i) => i + 1);
            } else {
              setPhase('quiz');
            }
          }}
        >
          <span>{currentStep.kind === 'ready' ? 'Start Quiz' : 'Continue'}</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};
