import React, { useState } from 'react';
import { Brain, Flame, Headphones, Layers, MessageSquarePlus, Target } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getAllTeachingItems } from '../../data/languages';
import type { DifficultyTier, QuizQuestion, TeachingItem } from '../../types/curriculum';
import {
  buildCompetitiveBlitz,
  buildListeningDrill,
  buildQuickQuiz,
  buildSentenceDrill,
  buildWeakSpotsQuiz,
  shuffleArray,
} from '../../utils/quiz';

interface PracticeHubProps {
  onStartQuiz: (
    title: string,
    questions: QuizQuestion[],
    xp: number,
    options?: { competitive?: boolean; isBlitz?: boolean; tier?: DifficultyTier }
  ) => void;
  onStartFlashcards: (items: TeachingItem[]) => void;
}

export const PracticeHub: React.FC<PracticeHubProps> = ({
  onStartQuiz,
  onStartFlashcards,
}) => {
  const { activeLanguage, progress } = useApp();
  const [tierFilter, setTierFilter] = useState<DifficultyTier | 'all'>('all');

  const completedIds = Object.entries(progress.lessons)
    .filter(([, p]) => p.completed)
    .map(([id]) => id);

  const allItems = getAllTeachingItems(activeLanguage);
  const weakCount = progress.missedQuestionIds?.length ?? 0;
  const activeTierArg = tierFilter === 'all' ? undefined : tierFilter;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Practice Hub</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
          Competitive drills, ear training, and mistake review.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
        {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={`chip ${tierFilter === t ? 'primary' : ''}`}
            style={{ minHeight: 34, textTransform: 'capitalize', whiteSpace: 'nowrap' }}
            onClick={() => setTierFilter(t)}
          >
            {t === 'all' ? 'All Tiers' : t}
          </button>
        ))}
      </div>

      {/* Competitive Blitz */}
      <button
        type="button"
        className="card"
        style={{
          textAlign: 'left',
          display: 'flex',
          gap: 14,
          alignItems: 'center',
          background: 'linear-gradient(135deg, #FDF0E9 0%, #FEF6E4 100%)',
          borderColor: 'var(--primary)',
        }}
        onClick={() =>
          onStartQuiz(
            'Competitive Blitz',
            buildCompetitiveBlitz(activeLanguage, 12),
            60,
            { competitive: true, isBlitz: true, tier: 'intermediate' }
          )
        }
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'var(--primary)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Flame size={24} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>Competitive Blitz (12Q)</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
            3 Hearts · 20s Timer · All 3 Tiers · Best: {progress.blitzHighScore ?? 0}/12 (+60 XP)
          </div>
        </div>
      </button>

      {/* Weak Spots Review */}
      <button
        type="button"
        className="card"
        disabled={weakCount === 0}
        style={{
          textAlign: 'left',
          display: 'flex',
          gap: 14,
          alignItems: 'center',
          opacity: weakCount === 0 ? 0.6 : 1,
        }}
        onClick={() =>
          onStartQuiz(
            'Weak Spots Review',
            buildWeakSpotsQuiz(activeLanguage, progress.missedQuestionIds ?? [], 10),
            35
          )
        }
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'var(--danger-soft)',
            color: 'var(--danger)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Target size={24} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>
            Weak Spots Review ({weakCount})
          </div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
            {weakCount > 0
              ? 'Re-drill questions you missed until you master them'
              : 'No missed questions right now—great job!'}
          </div>
        </div>
      </button>

      {/* Listening Comprehension */}
      <button
        type="button"
        className="card"
        style={{ textAlign: 'left', display: 'flex', gap: 14, alignItems: 'center' }}
        onClick={() =>
          onStartQuiz(
            'Listening Comprehension',
            buildListeningDrill(activeLanguage, 8, activeTierArg),
            35,
            { tier: activeTierArg }
          )
        }
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'var(--teal-soft)',
            color: 'var(--teal)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Headphones size={24} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>Listening Comprehension</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
            Audio-only Sanskrit ear training with native AI4Bharat voice (+35 XP)
          </div>
        </div>
      </button>

      <button
        type="button"
        className="card"
        style={{ textAlign: 'left', display: 'flex', gap: 14, alignItems: 'center' }}
        onClick={() =>
          onStartQuiz(
            'Quick Mixed Quiz',
            buildQuickQuiz(activeLanguage, completedIds, 8, activeTierArg),
            25,
            { tier: activeTierArg }
          )
        }
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'var(--primary-soft)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Brain size={24} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>Quick Mixed Quiz</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
            8 randomized questions from your learned lessons (+25 XP)
          </div>
        </div>
      </button>

      <button
        type="button"
        className="card"
        style={{ textAlign: 'left', display: 'flex', gap: 14, alignItems: 'center' }}
        onClick={() =>
          onStartQuiz(
            'Sentence Builder Drill',
            buildSentenceDrill(activeLanguage, completedIds, 6, activeTierArg),
            30,
            { tier: activeTierArg }
          )
        }
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'var(--teal-soft)',
            color: 'var(--teal)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <MessageSquarePlus size={24} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>Sentence Builder Drill</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
            Assemble real spoken Sanskrit sentences from word tiles (+30 XP)
          </div>
        </div>
      </button>

      <button
        type="button"
        className="card"
        style={{ textAlign: 'left', display: 'flex', gap: 14, alignItems: 'center' }}
        onClick={() => onStartFlashcards(shuffleArray(allItems).slice(0, 15))}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'var(--gold-soft)',
            color: '#9A6307',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Layers size={24} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>Flashcard Review</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
            Flip through 15 cards with audio &amp; mark what you’ve mastered
          </div>
        </div>
      </button>
    </div>
  );
};
