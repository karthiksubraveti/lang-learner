import React from 'react';
import { Brain, Layers, MessageSquarePlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getAllTeachingItems } from '../../data/languages';
import type { QuizQuestion, TeachingItem } from '../../types/curriculum';
import { buildQuickQuiz, buildSentenceDrill, shuffleArray } from '../../utils/quiz';

interface PracticeHubProps {
  onStartQuiz: (title: string, questions: QuizQuestion[], xp: number) => void;
  onStartFlashcards: (items: TeachingItem[]) => void;
}

export const PracticeHub: React.FC<PracticeHubProps> = ({
  onStartQuiz,
  onStartFlashcards,
}) => {
  const { activeLanguage, progress } = useApp();
  const completedIds = Object.entries(progress.lessons)
    .filter(([, p]) => p.completed)
    .map(([id]) => id);

  const allItems = getAllTeachingItems(activeLanguage);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Practice Hub</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
          Reinforce vocabulary, grammar, and speaking sentences.
        </p>
      </div>

      <button
        type="button"
        className="card"
        style={{ textAlign: 'left', display: 'flex', gap: 14, alignItems: 'center' }}
        onClick={() =>
          onStartQuiz(
            'Quick Mixed Quiz',
            buildQuickQuiz(activeLanguage, completedIds, 8),
            25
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
            buildSentenceDrill(activeLanguage, completedIds, 6),
            30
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
        onClick={() => onStartFlashcards(shuffleArray(allItems).slice(0, 12))}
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
            Flip through 12 cards with audio &amp; mark what you’ve mastered
          </div>
        </div>
      </button>
    </div>
  );
};
