export type DifficultyTier = 'beginner' | 'intermediate' | 'advanced';

export type LevelStage =
  | 'Foundation'
  | 'Building Blocks'
  | 'Phrases'
  | 'Speaking Sentences'
  | 'Grammar & Cases'
  | 'Tenses & Moods'
  | 'Fluency & Classical';

export interface WordBreakdown {
  native: string;
  transliteration: string;
  role: string;
  meaning: string;
}

export interface TeachingItem {
  id: string;
  native: string;
  transliteration: string;
  phonetic: string;
  meaning: string;
  partOfSpeech?: string;
  literal?: string;
  audioText?: string;
  example?: {
    native: string;
    transliteration: string;
    meaning: string;
  };
  breakdown?: WordBreakdown[];
}

export interface GrammarNote {
  title: string;
  explanation: string;
  table?: {
    headers: string[];
    rows: string[][];
  };
  tip?: string;
}

export interface DialogueLine {
  speaker: string;
  native: string;
  transliteration: string;
  meaning: string;
}

export interface QuizOption {
  id: string;
  label: string;
  sublabel?: string;
}

export interface MultipleChoiceQuestion {
  id: string;
  type: 'multiple-choice';
  prompt: string;
  promptNative?: string;
  promptTransliteration?: string;
  audioText?: string;
  hideSublabels?: boolean;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface FillBlankQuestion {
  id: string;
  type: 'fill-blank';
  prompt: string;
  sentenceBefore: string;
  sentenceAfter: string;
  transliterationHint?: string;
  translation: string;
  hideSublabels?: boolean;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface SentenceBuilderQuestion {
  id: string;
  type: 'sentence-builder';
  prompt: string;
  meaning: string;
  tiles: {
    native: string;
    transliteration: string;
  }[];
  correctOrder: string[];
  explanation: string;
  audioText: string;
}

export interface AudioChoiceQuestion {
  id: string;
  type: 'audio-choice';
  prompt: string;
  audioText: string;
  revealNative: string;
  revealTransliteration: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface AudioBuilderQuestion {
  id: string;
  type: 'audio-builder';
  prompt: string;
  audioText: string;
  meaningHint?: string;
  tiles: {
    native: string;
    transliteration: string;
  }[];
  correctOrder: string[];
  explanation: string;
}

export interface ErrorCorrectionQuestion {
  id: string;
  type: 'error-correction';
  prompt: string;
  sentenceTokens: string[];
  errorTokenIndex: number;
  translation: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
  audioText: string;
}

export interface TypeAnswerQuestion {
  id: string;
  type: 'type-answer';
  prompt: string;
  promptNative?: string;
  audioText?: string;
  placeholder: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  explanation: string;
}

export type QuizQuestion =
  | MultipleChoiceQuestion
  | FillBlankQuestion
  | SentenceBuilderQuestion
  | AudioChoiceQuestion
  | AudioBuilderQuestion
  | ErrorCorrectionQuestion
  | TypeAnswerQuestion;

export interface Lesson {
  id: string;
  unitId: string;
  order: number;
  title: string;
  subtitle: string;
  goal: string;
  xpReward: number;
  items: TeachingItem[];
  grammarNote?: GrammarNote;
  dialogue?: DialogueLine[];
  quiz: QuizQuestion[];
}

export interface Unit {
  id: string;
  order: number;
  tier: DifficultyTier;
  level: LevelStage;
  title: string;
  nativeTitle: string;
  subtitle: string;
  estimatedMinutes: number;
  lessons: Lesson[];
  checkpointQuiz?: QuizQuestion[];
}

export interface LanguagePack {
  id: string;
  name: string;
  nativeName: string;
  scriptName: string;
  direction: 'ltr' | 'rtl';
  ttsLangs: string[];
  accentColor: string;
  tagline: string;
  status: 'active' | 'coming-soon';
  units: Unit[];
}

export interface UserSettings {
  showTransliteration: boolean;
  showPhonetics: boolean;
  slowAudio: boolean;
}

export interface LessonProgress {
  completed: boolean;
  bestScore: number;
  totalQuestions: number;
  attempts: number;
  lastCompletedAt: string;
}

export type QuizMedal = 'none' | 'bronze' | 'silver' | 'gold' | 'platinum';

export interface UnitExamProgress {
  passed: boolean;
  bestScore: number;
  total: number;
  medal: QuizMedal;
}

export interface UserProgress {
  activeLanguageId: string;
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  lessons: Record<string, LessonProgress>;
  masteredItemIds: string[];
  missedQuestionIds: string[];
  unitExams: Record<string, UnitExamProgress>;
  blitzHighScore: number;
  bestCombo: number;
  settings: UserSettings;
}
