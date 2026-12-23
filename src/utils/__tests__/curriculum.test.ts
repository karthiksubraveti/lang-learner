import { describe, expect, it } from 'vitest';
import {
  LANGUAGES,
  getAllLessons,
  getAllTeachingItems,
  getLanguageById,
} from '../../data/languages';
import { SANSKRIT_AUDIO_MANIFEST } from '../../data/languages/sanskrit/audioManifest';

describe('Curriculum integrity', () => {
  it('registers Sanskrit as active with 5 units and 12 lessons', () => {
    const sanskrit = getLanguageById('sanskrit');
    expect(sanskrit.status).toBe('active');
    expect(sanskrit.units.length).toBe(5);
    expect(getAllLessons(sanskrit).length).toBe(12);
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

    const questionIds = lessons.flatMap((l) => l.quiz.map((q) => q.id));
    expect(new Set(questionIds).size).toBe(questionIds.length);
  });

  it('has valid options and correct answers for every quiz question', () => {
    const sanskrit = getLanguageById('sanskrit');
    const questions = getAllLessons(sanskrit).flatMap((l) => l.quiz);

    for (const q of questions) {
      if (q.type === 'multiple-choice' || q.type === 'fill-blank') {
        const optionIds = q.options.map((o) => o.id);
        expect(optionIds).toContain(q.correctOptionId);
      } else {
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
      }
    }
  });

  it('has valid pre-generated .m4a audio clips for every Sanskrit item, example, dialogue, and quiz prompt', () => {
    const sanskrit = getLanguageById('sanskrit');
    const expectedTexts = new Set<string>();

    for (const lesson of getAllLessons(sanskrit)) {
      for (const item of lesson.items) {
        expectedTexts.add((item.audioText ?? item.native).trim());
        if (item.example) expectedTexts.add(item.example.native.trim());
      }
      for (const line of lesson.dialogue ?? []) {
        expectedTexts.add(line.native.trim());
      }
      for (const q of lesson.quiz) {
        if ('audioText' in q && q.audioText) {
          expectedTexts.add(q.audioText.trim());
        }
      }
    }

    for (const text of expectedTexts) {
      const relPath = SANSKRIT_AUDIO_MANIFEST[text];
      expect(relPath, `Missing audio manifest entry for: ${text}`).toBeTruthy();
      expect(relPath.startsWith('/audio/sa/') && relPath.endsWith('.m4a')).toBe(true);
    }
  });
});
