import type { LanguagePack } from '../../../types/curriculum';
import { unit1Basics } from './unit1-basics';
import { unit2Identity } from './unit2-identity';
import { unit3Verbs } from './unit3-verbs';
import { unit4Sentences } from './unit4-sentences';
import { unit5Speaking } from './unit5-speaking';

export const sanskritLanguagePack: LanguagePack = {
  id: 'sanskrit',
  name: 'Sanskrit',
  nativeName: 'संस्कृतम्',
  scriptName: 'Devanagari',
  direction: 'ltr',
  ttsLangs: ['sa-IN', 'hi-IN', 'hi'],
  accentColor: '#C85524',
  tagline: 'From Devanagari sounds to speaking real conversational sentences.',
  status: 'active',
  units: [unit1Basics, unit2Identity, unit3Verbs, unit4Sentences, unit5Speaking],
};
