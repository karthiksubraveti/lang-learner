import { describe, expect, it } from 'vitest';
import { getLanguageById } from '../../data/languages';
import type { SentenceBuilderQuestion } from '../../types/curriculum';
import { buildQuickQuiz, buildSentenceDrill, checkQuizAnswer } from '../quiz';
import {
  computeUpdatedStreak,
  createDefaultProgress,
  recordLessonCompletion,
} from '../storage';

describe('Quiz & Progress utilities', () => {
  it('checks sentence-builder answers including duplicate tokens', () => {
    const q: SentenceBuilderQuestion = {
      id: 'test-sb',
      type: 'sentence-builder',
      prompt: 'Build:',
      meaning: 'No, I am not going.',
      tiles: [
        { native: 'अहम्', transliteration: 'aham' },
        { native: 'न', transliteration: 'na' },
        { native: 'गच्छामि', transliteration: 'gacchāmi' },
        { native: 'न', transliteration: 'na' },
      ],
      correctOrder: ['न', 'अहम्', 'न', 'गच्छामि'],
      explanation: 'test',
      audioText: 'न, अहम् न गच्छामि',
    };

    expect(checkQuizAnswer(q, ['न', 'अहम्', 'न', 'गच्छामि'])).toBe(true);
    expect(checkQuizAnswer(q, ['अहम्', 'न', 'गच्छामि'])).toBe(false);

    // Simulate QuizRunner's single shuffle + index mapping
    const shuffled = [q.tiles[2], q.tiles[1], q.tiles[0], q.tiles[3]];
    const pickedIndices = [1, 2, 3, 0];
    const mappedAnswer = pickedIndices.map((i) => shuffled[i].native);
    expect(checkQuizAnswer(q, mappedAnswer)).toBe(true);
  });

  it('builds quick quiz and sentence drills for new and returning learners', () => {
    const sanskrit = getLanguageById('sanskrit');
    expect(buildQuickQuiz(sanskrit, [], 5).length).toBe(5);
    expect(buildSentenceDrill(sanskrit, [], 4).length).toBe(4);
    expect(buildQuickQuiz(sanskrit, ['sa-1-1', 'sa-4-1'], 6).length).toBe(6);
  });

  it('computes streaks and records lesson completion', () => {
    expect(computeUpdatedStreak(0, null, '2026-12-23')).toBe(1);
    expect(computeUpdatedStreak(3, '2026-12-23', '2026-12-23')).toBe(3);
    expect(computeUpdatedStreak(3, '2026-12-22', '2026-12-23')).toBe(4);
    expect(computeUpdatedStreak(3, '2026-12-20', '2026-12-23')).toBe(1);

    const base = createDefaultProgress();
    const updated = recordLessonCompletion(
      base,
      'sa-1-1',
      5,
      5,
      20,
      ['sa-v-a'],
      '2026-12-23'
    );
    expect(updated.xp).toBe(20);
    expect(updated.streak).toBe(1);
    expect(updated.lessons['sa-1-1'].completed).toBe(true);
    expect(updated.masteredItemIds).toContain('sa-v-a');
  });
});
