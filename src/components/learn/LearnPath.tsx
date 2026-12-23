import React from 'react';
import { CheckCircle2, Play, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getAllLessons } from '../../data/languages';
import type { Lesson } from '../../types/curriculum';
import { ProgressBar } from '../common/ProgressBar';

interface LearnPathProps {
  onStartLesson: (lesson: Lesson) => void;
}

export const LearnPath: React.FC<LearnPathProps> = ({ onStartLesson }) => {
  const { activeLanguage, progress } = useApp();
  const allLessons = getAllLessons(activeLanguage);
  const completedCount = allLessons.filter(
    (l) => progress.lessons[l.id]?.completed
  ).length;

  const nextLesson =
    allLessons.find((l) => !progress.lessons[l.id]?.completed) ?? allLessons[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Hero Continue Card */}
      {nextLesson && (
        <div
          className="card"
          style={{
            background: 'linear-gradient(135deg, #C85524 0%, #A54218 100%)',
            color: '#FFFFFF',
            border: 'none',
            padding: 18,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12,
              fontWeight: 700,
              opacity: 0.9,
            }}
          >
            <span>
              {completedCount === allLessons.length
                ? 'COURSE COMPLETE'
                : 'CONTINUE LEARNING'}
            </span>
            <span>
              {completedCount} / {allLessons.length} lessons
            </span>
          </div>

          <h1 style={{ margin: '6px 0 4px', fontSize: 20, fontWeight: 800 }}>
            {nextLesson.title}
          </h1>
          <p style={{ margin: '0 0 14px', fontSize: 13, opacity: 0.92 }}>
            {nextLesson.subtitle}
          </p>

          <div style={{ marginBottom: 14 }}>
            <ProgressBar value={completedCount} max={allLessons.length} height={8} />
          </div>

          <button
            type="button"
            onClick={() => onStartLesson(nextLesson)}
            className="btn btn-full"
            style={{
              background: '#FFFFFF',
              color: 'var(--primary-dark)',
              minHeight: 46,
            }}
          >
            <Play size={17} fill="currentColor" />
            <span>
              {completedCount === 0
                ? 'Start First Lesson'
                : completedCount === allLessons.length
                ? 'Review Lesson'
                : 'Continue Lesson'}
            </span>
          </button>
        </div>
      )}

      {/* Units & Lessons */}
      {activeLanguage.units.map((unit) => {
        const unitCompleted = unit.lessons.filter(
          (l) => progress.lessons[l.id]?.completed
        ).length;

        return (
          <section key={unit.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                padding: '4px 2px 0',
              }}
            >
              <div>
                <span className="chip primary" style={{ marginBottom: 6 }}>
                  Unit {unit.order} · {unit.level}
                </span>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                  {unit.title}
                </h2>
                <div
                  className="devanagari"
                  style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}
                >
                  {unit.nativeTitle}
                </div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
                {unitCompleted}/{unit.lessons.length}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {unit.lessons.map((lesson) => {
                const lessonProg = progress.lessons[lesson.id];
                const isDone = Boolean(lessonProg?.completed);
                const isNext = nextLesson?.id === lesson.id;

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onStartLesson(lesson)}
                    className="card"
                    style={{
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '14px 16px',
                      borderColor: isNext
                        ? 'var(--primary)'
                        : isDone
                        ? 'rgba(30, 126, 78, 0.35)'
                        : 'var(--border)',
                      background: isNext ? 'var(--primary-soft)' : 'var(--surface)',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontWeight: 800, fontSize: 15 }}>
                          {lesson.order}. {lesson.title}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                        {lesson.subtitle}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          marginTop: 6,
                          fontSize: 12,
                          fontWeight: 700,
                          color: 'var(--muted)',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <Sparkles size={13} color="var(--gold)" /> +{lesson.xpReward} XP
                        </span>
                        {lessonProg && (
                          <span style={{ color: 'var(--success)' }}>
                            Best: {lessonProg.bestScore}/{lessonProg.totalQuestions}
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={{ flexShrink: 0 }}>
                      {isDone ? (
                        <CheckCircle2 size={24} color="var(--success)" />
                      ) : (
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            background: isNext ? 'var(--primary)' : 'var(--surface-soft)',
                            color: isNext ? '#FFFFFF' : 'var(--ink)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Play size={16} fill="currentColor" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
