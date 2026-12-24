import React, { useState } from 'react';
import { Award, CheckCircle2, ChevronDown, ChevronRight, Play, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DifficultyTier, Lesson, Unit } from '../../types/curriculum';
import { ProgressBar } from '../common/ProgressBar';

interface LearnPathProps {
  onStartLesson: (lesson: Lesson, tier: DifficultyTier) => void;
  onStartUnitExam: (unit: Unit) => void;
}

const TIERS: { id: DifficultyTier; label: string; native: string }[] = [
  { id: 'beginner', label: 'Beginner', native: 'प्रारम्भिकः' },
  { id: 'intermediate', label: 'Intermediate', native: 'मध्यमः' },
  { id: 'advanced', label: 'Advanced', native: 'उन्नतः' },
];

export const LearnPath: React.FC<LearnPathProps> = ({
  onStartLesson,
  onStartUnitExam,
}) => {
  const { activeLanguage, progress } = useApp();
  const [activeTier, setActiveTier] = useState<DifficultyTier>('beginner');
  const [collapsedUnits, setCollapsedUnits] = useState<Record<string, boolean>>({});

  const tierUnits = activeLanguage.units.filter((u) => u.tier === activeTier);
  const tierLessons = tierUnits.flatMap((u) => u.lessons);
  const completedInTier = tierLessons.filter(
    (l) => progress.lessons[l.id]?.completed
  ).length;

  const nextLesson =
    tierLessons.find((l) => !progress.lessons[l.id]?.completed) ?? tierLessons[0];

  const toggleUnit = (unitId: string) => {
    setCollapsedUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Tier Selector Tabs */}
      <div className="tier-tabs" role="tablist" aria-label="Difficulty tiers">
        {TIERS.map((t) => {
          const isSelected = activeTier === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`tier-tab ${isSelected ? 'active' : ''}`}
              onClick={() => setActiveTier(t.id)}
            >
              <span>{t.label}</span>
              <span className="devanagari" style={{ fontSize: 11, opacity: 0.85 }}>
                {t.native}
              </span>
            </button>
          );
        })}
      </div>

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
              {completedInTier === tierLessons.length
                ? `${activeTier.toUpperCase()} COMPLETE`
                : `${activeTier.toUpperCase()} PATH`}
            </span>
            <span>
              {completedInTier} / {tierLessons.length} lessons
            </span>
          </div>

          <h1 style={{ margin: '6px 0 4px', fontSize: 20, fontWeight: 800 }}>
            {nextLesson.title}
          </h1>
          <p style={{ margin: '0 0 14px', fontSize: 13, opacity: 0.92 }}>
            {nextLesson.subtitle}
          </p>

          <div style={{ marginBottom: 14 }}>
            <ProgressBar value={completedInTier} max={tierLessons.length} height={8} />
          </div>

          <button
            type="button"
            onClick={() => onStartLesson(nextLesson, activeTier)}
            className="btn btn-full"
            style={{
              background: '#FFFFFF',
              color: 'var(--primary-dark)',
              minHeight: 46,
            }}
          >
            <Play size={17} fill="currentColor" />
            <span>
              {completedInTier === 0
                ? 'Start Tier'
                : completedInTier === tierLessons.length
                ? 'Review Lesson'
                : 'Continue Lesson'}
            </span>
          </button>
        </div>
      )}

      {/* Units & Lessons */}
      {tierUnits.map((unit) => {
        const unitCompleted = unit.lessons.filter(
          (l) => progress.lessons[l.id]?.completed
        ).length;
        const isCollapsed = Boolean(collapsedUnits[unit.id]);
        const examProg = progress.unitExams?.[unit.id];

        return (
          <section key={unit.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              type="button"
              onClick={() => toggleUnit(unit.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 2px 0',
                textAlign: 'left',
              }}
            >
              <div>
                <span className="chip primary" style={{ marginBottom: 6 }}>
                  Unit {unit.order} · {unit.level}
                </span>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{unit.title}</h2>
                <div className="devanagari" style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>
                  {unit.nativeTitle}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
                <span>
                  {unitCompleted}/{unit.lessons.length}
                </span>
                {isCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
              </div>
            </button>

            {!isCollapsed && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {unit.lessons.map((lesson) => {
                  const lessonProg = progress.lessons[lesson.id];
                  const isDone = Boolean(lessonProg?.completed);
                  const isNext = nextLesson?.id === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => onStartLesson(lesson, unit.tier)}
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
                        <div style={{ fontWeight: 800, fontSize: 15 }}>
                          {lesson.order}. {lesson.title}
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

                {unit.checkpointQuiz && unit.checkpointQuiz.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onStartUnitExam(unit)}
                    className="card"
                    style={{
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '12px 16px',
                      background: 'var(--gold-soft)',
                      borderColor: 'rgba(217, 145, 22, 0.45)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Award size={22} color="#9A6307" />
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 14, color: '#7A4E04' }}>
                          Unit {unit.order} Mastery Exam
                        </div>
                        <div style={{ fontSize: 12, color: '#9A6307' }}>
                          {examProg?.passed
                            ? `Medal: ${examProg.medal.toUpperCase()} (${examProg.bestScore}/${examProg.total})`
                            : `${unit.checkpointQuiz.length} competitive questions · +60 XP`}
                        </div>
                      </div>
                    </div>
                    <span className="chip" style={{ background: '#FFFFFF', color: '#9A6307' }}>
                      Challenge
                    </span>
                  </button>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
