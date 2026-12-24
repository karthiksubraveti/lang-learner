import { describe, expect, it } from 'vitest';
import {
  LANGUAGES,
  getAllLessons,
  getAllTeachingItems,
  getLanguageById,
} from '../../data/languages';
import { SANSKRIT_AUDIO_MANIFEST } from '../../data/languages/sanskrit/audioManifest';

describe('Curriculum integrity', () => {
  it('registers Sanskrit as active with 3 tiers, 18 units, 51 lessons, and 18 checkpoints', () => {
    const sanskrit = getLanguageById('sanskrit');
    expect(sanskrit.status).toBe('active');
    expect(sanskrit.units.length).toBe(18);
    expect(getAllLessons(sanskrit).length).toBe(51);
    expect(sanskrit.units.filter((u) => (u.checkpointQuiz?.length ?? 0) > 0).length).toBe(18);

    expect(sanskrit.units.filter((u) => u.tier === 'beginner').length).toBe(6);
    expect(sanskrit.units.filter((u) => u.tier === 'intermediate').length).toBe(6);
    expect(sanskrit.units.filter((u) => u.tier === 'advanced').length).toBe(6);

    expect(LANGUAGES.some((l) => l.status === 'coming-soon')).toBe(true);
  });

  it('has unique unit, lesson, teaching item, and quiz question IDs', () => {
    const sanskrit = getLanguageById('sanskrit');
    const unitIds = sanskrit.units.map((u) => u.id);
    expect(new Set(unitIds).size).toBe(unitIds.length);

    const lessons = getAllLessons(sanskrit);
    const lessonIds = lessons.map((l) => l.id);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);

    const itemIds = getAllTeachingItems(sanskrit).map((i) => i.id);
    expect(new Set(itemIds).size).toBe(itemIds.length);

    const questionIds = [
      ...lessons.flatMap((l) => l.quiz.map((q) => q.id)),
      ...sanskrit.units.flatMap((u) => (u.checkpointQuiz ?? []).map((q) => q.id)),
    ];
    expect(new Set(questionIds).size).toBe(questionIds.length);
  });

  it('has valid options and correct answers for all 7 quiz question types', () => {
    const sanskrit = getLanguageById('sanskrit');
    const questions = [
      ...getAllLessons(sanskrit).flatMap((l) => l.quiz),
      ...sanskrit.units.flatMap((u) => u.checkpointQuiz ?? []),
    ];

    for (const q of questions) {
      if (q.type === 'multiple-choice' || q.type === 'fill-blank' || q.type === 'audio-choice') {
        const optionIds = q.options.map((o) => o.id);
        expect(optionIds).toContain(q.correctOptionId);
        if (q.type === 'audio-choice') {
          expect(q.audioText.trim().length).toBeGreaterThan(0);
        }
      } else if (q.type === 'sentence-builder' || q.type === 'audio-builder') {
        expect(q.correctOrder.length).toBeGreaterThan(0);
        const tileCounts = new Map<string, number>();
        for (const t of q.tiles) {
          tileCounts.set(t.native, (tileCounts.get(t.native) ?? 0) + 1);
        }
        const neededCounts = new Map<string, number>();
        for (const word of q.correctOrder) {
          neededCounts.set(word, (neededCounts.get(word) ?? 0) + 1);
        }
        for (const [word, count] of neededCounts.entries()) {
          expect(tileCounts.get(word) ?? 0).toBeGreaterThanOrEqual(count);
        }
        if (q.type === 'audio-builder') {
          expect(q.audioText.trim().length).toBeGreaterThan(0);
        }
      } else if (q.type === 'error-correction') {
        expect(q.errorTokenIndex).toBeGreaterThanOrEqual(0);
        expect(q.errorTokenIndex).toBeLessThan(q.sentenceTokens.length);
        expect(q.options.map((o) => o.id)).toContain(q.correctOptionId);
      } else if (q.type === 'type-answer') {
        expect(q.acceptedAnswers.length).toBeGreaterThan(0);
      }
    }
  });

  it('has valid pre-generated .m4a audio clips on disk for every Sanskrit item, example, dialogue, and quiz prompt', () => {
    const sanskrit = getLanguageById('sanskrit');
    expect(Object.keys(SANSKRIT_AUDIO_MANIFEST).length).toBeGreaterThanOrEqual(1000);

    const expectedTexts = new Set<string>();

    for (const item of getAllTeachingItems(sanskrit)) {
      expectedTexts.add((item.audioText ?? item.native).trim());
      if (item.example) expectedTexts.add(item.example.native.trim());
    }

    for (const lesson of getAllLessons(sanskrit)) {
      for (const line of lesson.dialogue ?? []) {
        expectedTexts.add(line.native.trim());
      }
      for (const q of lesson.quiz) {
        if ('audioText' in q && q.audioText) {
          expectedTexts.add(q.audioText.trim());
        }
      }
    }

    for (const unit of sanskrit.units) {
      for (const q of unit.checkpointQuiz ?? []) {
        if ('audioText' in q && q.audioText) {
          expectedTexts.add(q.audioText.trim());
        }
      }
    }

    for (const text of expectedTexts) {
      const relPath = SANSKRIT_AUDIO_MANIFEST[text];
      expect(relPath, `Missing audio manifest entry for: ${text}`).toBeTruthy();
      expect(relPath.startsWith('/audio/sa/sa-v4-') && relPath.endsWith('.m4a')).toBe(true);
    }
  });
});
