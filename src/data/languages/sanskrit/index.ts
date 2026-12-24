import type { LanguagePack } from '../../../types/curriculum';
import { unit1Basics } from './unit1-basics';
import { unit2Identity } from './unit2-identity';
import { unit3Verbs } from './unit3-verbs';
import { unit4Sentences } from './unit4-sentences';
import { unit5Speaking } from './unit5-speaking';
import { unitNumbersBeginner } from './unit-numbers-beginner';
import { unit6Cases } from './unit6-cases';
import { unit7Past } from './unit7-past';
import { unit8FutureCommands } from './unit8-future-commands';
import { unit9Connectors } from './unit9-connectors';
import { unit10RealWorld } from './unit10-real-world';
import { unitNumbersIntermediate } from './unit-numbers-intermediate';
import { unit11DualAgreement } from './unit11-dual-agreement';
import { unit12MoodsPassive } from './unit12-moods-passive';
import { unit13Sandhi } from './unit13-sandhi';
import { unit14SamasaClauses } from './unit14-samasa-clauses';
import { unit15ClassicalCapstone } from './unit15-classical-capstone';
import { unitNumbersAdvanced } from './unit-numbers-advanced';

export const sanskritLanguagePack: LanguagePack = {
  id: 'sanskrit',
  name: 'Sanskrit',
  nativeName: 'संस्कृतम्',
  scriptName: 'Devanagari',
  direction: 'ltr',
  ttsLangs: ['sa-IN', 'hi-IN', 'hi'],
  accentColor: '#C85524',
  tagline: 'Beginner to Advanced: from Devanagari sounds to classical fluency.',
  status: 'active',
  units: [
    unit1Basics,
    unit2Identity,
    unit3Verbs,
    unit4Sentences,
    unit5Speaking,
    unitNumbersBeginner,
    unit6Cases,
    unit7Past,
    unit8FutureCommands,
    unit9Connectors,
    unit10RealWorld,
    unitNumbersIntermediate,
    unit11DualAgreement,
    unit12MoodsPassive,
    unit13Sandhi,
    unit14SamasaClauses,
    unit15ClassicalCapstone,
    unitNumbersAdvanced,
  ],
};
