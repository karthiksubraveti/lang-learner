import { describe, expect, it } from 'vitest';
import { getLanguageById } from '../../data/languages';
import type {
  AudioBuilderQuestion,
  AudioChoiceQuestion,
  ErrorCorrectionQuestion,
  SentenceBuilderQuestion,
  TypeAnswerQuestion,
} from '../../types/curriculum';
import {
  buildCompetitiveBlitz,
  buildListeningDrill,
  buildQuickQuiz,
  buildSentenceDrill,
  buildWeakSpotsQuiz,
  checkQuizAnswer,
  getPassThreshold,
  normalizeTypedAnswer,
} from '../quiz';
import {
  computeQuizMedal,
  computeUpdatedStreak,
  createDefaultProgress,
  recordBlitzScore,
  recordLessonCompletion,
  recordMissedQuestions,
  recordUnitExam,
} from '../storage';

describe('Quiz & Progress utilities', () => {
  it('normalizes typed answers by stripping IAST diacritics and punctuation', () => {
    expect(normalizeTypedAnswer('śvaḥ')).toBe('svah');
    expect(normalizeTypedAnswer('Saṃskṛtam!')).toBe('samskrtam');
    expect(normalizeTypedAnswer('  aham gṛham gacchāmi।  ')).toBe('aham grham gacchami');
  });

  it('returns tier-based pass thresholds', () => {
    expect(getPassThreshold('beginner')).toBe(0.6);
    expect(getPassThreshold('intermediate')).toBe(0.75);
    expect(getPassThreshold('advanced')).toBe(0.8);
  });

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

  it('checks audio-choice, audio-builder, error-correction, and type-answer', () => {
    const ac: AudioChoiceQuestion = {
      id: 'test-ac',
      type: 'audio-choice',
      prompt: 'Listen:',
      audioText: 'नमस्ते',
      revealNative: 'नमस्ते',
      revealTransliteration: 'namaste',
      options: [
        { id: 'a', label: 'Hello' },
        { id: 'b', label: 'Water' },
      ],
      correctOptionId: 'a',
      explanation: 'test',
    };
    expect(checkQuizAnswer(ac, 'a')).toBe(true);
    expect(checkQuizAnswer(ac, 'b')).toBe(false);

    const ab: AudioBuilderQuestion = {
      id: 'test-ab',
      type: 'audio-builder',
      prompt: 'Build what you hear:',
      audioText: 'अहम् पठामि',
      tiles: [
        { native: 'अहम्', transliteration: 'aham' },
        { native: 'पठामि', transliteration: 'paṭhāmi' },
      ],
      correctOrder: ['अहम्', 'पठामि'],
      explanation: 'test',
    };
    expect(checkQuizAnswer(ab, ['अहम्', 'पठामि'])).toBe(true);
    expect(checkQuizAnswer(ab, ['पठामि', 'अहम्'])).toBe(false);

    const ec: ErrorCorrectionQuestion = {
      id: 'test-ec',
      type: 'error-correction',
      prompt: 'Fix:',
      sentenceTokens: ['श्वः', 'अहम्', 'गच्छामि'],
      errorTokenIndex: 2,
      translation: 'Tomorrow I will go.',
      audioText: 'श्वः अहम् गमिष्यामि',
      options: [
        { id: 'a', label: 'गमिष्यामि' },
        { id: 'b', label: 'अगच्छम्' },
      ],
      correctOptionId: 'a',
      explanation: 'test',
    };
    expect(checkQuizAnswer(ec, { tokenIndex: 2, optionId: 'a' })).toBe(true);
    expect(checkQuizAnswer(ec, { tokenIndex: 1, optionId: 'a' })).toBe(false);
    expect(checkQuizAnswer(ec, { tokenIndex: 2, optionId: 'b' })).toBe(false);

    const ta: TypeAnswerQuestion = {
      id: 'test-ta',
      type: 'type-answer',
      prompt: 'Type:',
      placeholder: 'e.g., shvah',
      acceptedAnswers: ['śvaḥ', 'shvah'],
      displayAnswer: 'śvaḥ',
      explanation: 'test',
    };
    expect(checkQuizAnswer(ta, 'svah')).toBe(true);
    expect(checkQuizAnswer(ta, 'SHVAH')).toBe(true);
    expect(checkQuizAnswer(ta, 'hyah')).toBe(false);
  });

  it('builds quick quiz, sentence drills, listening drills, weak spots, and competitive blitz', () => {
    const sanskrit = getLanguageById('sanskrit');
    expect(buildQuickQuiz(sanskrit, [], 5).length).toBe(5);
    expect(buildSentenceDrill(sanskrit, [], 4).length).toBe(4);
    expect(buildQuickQuiz(sanskrit, ['sa-1-1', 'sa-4-1'], 6).length).toBe(6);
    expect(buildListeningDrill(sanskrit, 6).length).toBe(6);
    expect(buildWeakSpotsQuiz(sanskrit, ['sa-1-1-q1', 'sa-8-1-q1'], 5).length).toBe(2);
    expect(buildCompetitiveBlitz(sanskrit, 12).length).toBe(12);
  });

  it('computes medals, streaks, missed questions, unit exams, and blitz scores', () => {
    expect(computeQuizMedal(100)).toBe('platinum');
    expect(computeQuizMedal(92)).toBe('gold');
    expect(computeQuizMedal(75)).toBe('silver');
    expect(computeQuizMedal(60)).toBe('bronze');
    expect(computeQuizMedal(50)).toBe('none');

    expect(computeUpdatedStreak(0, null, '2026-12-23')).toBe(1);
    expect(computeUpdatedStreak(3, '2026-12-23', '2026-12-23')).toBe(3);
    expect(computeUpdatedStreak(3, '2026-12-22', '2026-12-23')).toBe(4);
    expect(computeUpdatedStreak(3, '2026-12-20', '2026-12-23')).toBe(1);

    let progress = createDefaultProgress();
    progress = recordLessonCompletion(progress, 'sa-1-1', 5, 5, 20, ['sa-v-a'], '2026-12-23', 0.6, 5);
    expect(progress.xp).toBe(20);
    expect(progress.streak).toBe(1);
    expect(progress.bestCombo).toBe(5);
    expect(progress.lessons['sa-1-1'].completed).toBe(true);
    expect(progress.masteredItemIds).toContain('sa-v-a');

    progress = recordMissedQuestions(progress, ['q1', 'q2'], []);
    expect(progress.missedQuestionIds).toEqual(['q1', 'q2']);
    progress = recordMissedQuestions(progress, ['q3'], ['q1']);
    expect(progress.missedQuestionIds).toEqual(['q2', 'q3']);

    progress = recordUnitExam(progress, 'sa-unit-1', 4, 4, 60, '2026-12-23', 0.75);
    expect(progress.unitExams['sa-unit-1'].medal).toBe('platinum');
    progress = recordUnitExam(progress, 'sa-unit-1', 3, 4, 60, '2026-12-23', 0.75);
    expect(progress.unitExams['sa-unit-1'].medal).toBe('platinum');

    progress = recordBlitzScore(progress, 10, 8, 50, '2026-12-23');
    expect(progress.blitzHighScore).toBe(10);
    expect(progress.bestCombo).toBe(8);
  });
});
