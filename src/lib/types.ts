export type Lang = 'ar' | 'en'
export type Difficulty = 1 | 2 | 3 | 4 // Beginner, Intermediate, Advanced, Professional
export type LengthClass = 'short' | 'medium' | 'long'
export type TestMode = 'words' | 'sentences' | 'paragraphs' | 'numbers' | 'punctuation' | 'symbols'
export type Role = 'user' | 'admin'
export type ThemePref = 'dark' | 'light' | 'system'

export interface TextItem {
  id: string
  title: string
  lang: Lang
  category: string
  difficulty: Difficulty
  content: string
  custom?: boolean
}

export interface Category {
  id: string
  ar: string
  en: string
  custom?: boolean
}

export interface DifficultyMeta {
  level: Difficulty
  ar: string
  en: string
  targetWpm: number
  targetAccuracy: number
}

export interface User {
  id: string
  name: string
  email: string
  salt: string
  hash: string
  role: Role
  createdAt: number
  defaultPw?: boolean
}

export interface Goals {
  wpm: number
  accuracy: number
  minutesPerDay: number
}

export interface Settings {
  theme: ThemePref
  lang: Lang
  fontSize: number // px of the typing text
  sound: boolean
  showKeyboard: boolean
  fingerGuide: boolean
  blockOnError: boolean
  caretBlink: boolean
}

export interface Sample {
  t: number // seconds since start
  wpm: number
  raw: number
  errors: number
}

export interface TestResult {
  id: string
  ts: number
  wpm: number
  rawWpm: number
  cpm: number
  accuracy: number
  correct: number
  incorrect: number
  typed: number
  words: number
  duration: number // seconds actually typed
  limit: number // configured limit in seconds (0 = untimed)
  lang: Lang
  mode: TestMode | 'library' | 'lesson' | 'daily'
  textId?: string
  lessonId?: string
  dailyTask?: string
  passed?: boolean
  samples: Sample[]
  errorChars: Record<string, number>
}

export interface TestConfig {
  lang: Lang
  mode: TestMode
  duration: number // seconds, 0 = until the text is finished
  textId?: string
  customText?: string
  title?: string
  blind?: boolean
  lessonId?: string
  dailyTask?: string
  targetWpm?: number
  targetAccuracy?: number
  source?: 'test' | 'library' | 'lesson' | 'daily'
  /** generated drill (lessons): random pseudo-words from a key set, or short words */
  drill?: { kind: 'letters' | 'words'; keys?: string[]; maxLen?: number; count?: number }
  /** pick a random library text matching these categories / difficulties (lessons) */
  pool?: { cats: string[]; diffs: number[] }
}

export interface Metrics {
  wpm: number
  rawWpm: number
  cpm: number
  accuracy: number
  correct: number
  incorrect: number
  typed: number
  words: number
}

export interface LessonProgress {
  best: number // best wpm
  accuracy: number // best accuracy
  passed: boolean
  attempts: number
  ts: number
}

export interface TextOverrides {
  added: TextItem[]
  edited: Record<string, TextItem>
  deleted: string[]
  categories: Category[]
  hiddenCategories: string[]
}
