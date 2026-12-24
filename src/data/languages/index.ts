import type { LanguagePack, Lesson, TeachingItem } from '../../types/curriculum';
import { sanskritLanguagePack } from './sanskrit';
import { EXTRA_SANSKRIT_PHRASES } from './sanskrit/phraseBank';

export const LANGUAGES: LanguagePack[] = [
  sanskritLanguagePack,
  {
    id: 'hindi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    scriptName: 'Devanagari',
    direction: 'ltr',
    ttsLangs: ['hi-IN'],
    accentColor: '#1D6868',
    tagline: 'Everyday conversational Hindi—coming soon.',
    status: 'coming-soon',
    units: [],
  },
  {
    id: 'tamil',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    scriptName: 'Tamil',
    direction: 'ltr',
    ttsLangs: ['ta-IN'],
    accentColor: '#9D4EDD',
    tagline: 'Classical & spoken Tamil—coming soon.',
    status: 'coming-soon',
    units: [],
  },
  {
    id: 'spanish',
    name: 'Spanish',
    nativeName: 'Español',
    scriptName: 'Latin',
    direction: 'ltr',
    ttsLangs: ['es-ES', 'es-MX'],
    accentColor: '#D99116',
    tagline: 'Practical travel & conversation—coming soon.',
    status: 'coming-soon',
    units: [],
  },
  {
    id: 'japanese',
    name: 'Japanese',
    nativeName: '日本語',
    scriptName: 'Kana & Kanji',
    direction: 'ltr',
    ttsLangs: ['ja-JP'],
    accentColor: '#C43235',
    tagline: 'Hiragana, Katakana & daily speech—coming soon.',
    status: 'coming-soon',
    units: [],
  },
];

export function getLanguageById(id: string): LanguagePack {
  return LANGUAGES.find((lang) => lang.id === id) ?? sanskritLanguagePack;
}

export function getAllLessons(language: LanguagePack): Lesson[] {
  return language.units.flatMap((unit) => unit.lessons);
}

export function getLessonById(
  language: LanguagePack,
  lessonId: string
): Lesson | undefined {
  return getAllLessons(language).find((lesson) => lesson.id === lessonId);
}

export function getAllTeachingItems(
  language: LanguagePack
): (TeachingItem & { unitId: string; unitTitle: string; lessonId: string })[] {
  const unitItems = language.units.flatMap((unit) =>
    unit.lessons.flatMap((lesson) =>
      lesson.items.map((item) => ({
        ...item,
        unitId: unit.id,
        unitTitle: unit.title,
        lessonId: lesson.id,
      }))
    )
  );
  if (language.id === 'sanskrit') {
    const extra = EXTRA_SANSKRIT_PHRASES.map((item) => ({
      ...item,
      unitId: 'sa-unit-10',
      unitTitle: 'Phrase Bank',
      lessonId: 'sa-phrase-bank',
    }));
    return [...unitItems, ...extra];
  }
  return unitItems;
}
