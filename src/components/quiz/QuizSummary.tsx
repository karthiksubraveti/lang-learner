import React from 'react';
import { Award, Flame, RotateCcw, Sparkles } from 'lucide-react';
import type { Lesson, QuizQuestion } from '../../types/curriculum';
import { computeQuizMedal } from '../../utils/storage';

interface QuizSummaryProps {
  score: number;
  total: number;
  xpEarned: number;
  missedQuestions: QuizQuestion[];
  maxCombo?: number;
  nextLesson?: Lesson;
  onRetry: () => void;
  onNextLesson?: (lesson: Lesson) => void;
  onDone: () => void;
}

export const QuizSummary: React.FC<QuizSummaryProps> = ({
  score,
  total,
  xpEarned,
  missedQuestions,
  maxCombo = 0,
  nextLesson,
  onRetry,
  onNextLesson,
  onDone,
}) => {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const medal = computeQuizMedal(pct);
  const praise =
    pct >= 90
      ? 'अत्युत्तमम्! (Outstanding!)'
      : pct >= 75
      ? 'उत्तमम्! (Well done!)'
      : pct >= 60
      ? 'साधु! (Good effort!)'
      : 'पुनः प्रयतताम्! (Keep practicing!)';

  return (
    <div className="overlay-screen">
      <div className="overlay-body" style={{ justifyContent: 'center' }}>
        <div className="card" style={{ padding: 24, textAlign: 'center' }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'var(--gold-soft)',
              color: '#9A6307',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px',
            }}
          >
            <Award size={32} />
          </div>

          {medal !== 'none' && (
            <span className="chip primary" style={{ marginBottom: 8, textTransform: 'uppercase' }}>
              {medal} Medal
            </span>
          )}

          <h2 className="devanagari" style={{ margin: '0 0 6px', fontSize: 22 }}>
            {praise}
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--muted)' }}>
            You scored <strong>{score}</strong> out of <strong>{total}</strong> ({pct}%)
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 999,
                background: 'var(--gold-soft)',
                color: '#9A6307',
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              <Sparkles size={15} /> +{xpEarned} XP
            </div>
            {maxCombo >= 2 && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: 999,
                  background: 'var(--primary-soft)',
                  color: 'var(--primary-dark)',
                  fontWeight: 800,
                  fontSize: 14,
                }}
              >
                <Flame size={15} /> {maxCombo}x Best Combo
              </div>
            )}
          </div>
        </div>

        {missedQuestions.length > 0 && (
          <div className="card" style={{ padding: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>
              Quick Review ({missedQuestions.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {missedQuestions.map((q) => (
                <div
                  key={q.id}
                  style={{
                    padding: 10,
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-soft)',
                    fontSize: 13,
                  }}
                >
                  <div style={{ fontWeight: 700 }}>{q.prompt}</div>
                  <div style={{ color: 'var(--muted)', marginTop: 2 }}>{q.explanation}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="overlay-footer" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {nextLesson && onNextLesson && (
          <button
            type="button"
            className="btn btn-primary btn-full"
            onClick={() => onNextLesson(nextLesson)}
          >
            Next: {nextLesson.title}
          </button>
        )}
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onRetry}>
            <RotateCcw size={16} /> Retry
          </button>
          <button type="button" className="btn btn-teal" style={{ flex: 1 }} onClick={onDone}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
