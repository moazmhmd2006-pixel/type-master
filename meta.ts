import type { Category, DifficultyMeta } from '../lib/types'

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'ar-short', ar: 'نصوص عربية قصيرة', en: 'Short Arabic texts' },
  { id: 'ar-medium', ar: 'نصوص عربية متوسطة', en: 'Medium Arabic texts' },
  { id: 'ar-long', ar: 'نصوص عربية طويلة', en: 'Long Arabic texts' },
  { id: 'en-short', ar: 'نصوص إنجليزية قصيرة', en: 'Short English texts' },
  { id: 'en-medium', ar: 'نصوص إنجليزية متوسطة', en: 'Medium English texts' },
  { id: 'en-long', ar: 'نصوص إنجليزية طويلة', en: 'Long English texts' },
  { id: 'technical', ar: 'نصوص تقنية', en: 'Technical texts' },
  { id: 'technology', ar: 'نصوص عن التكنولوجيا', en: 'Technology' },
  { id: 'cyber', ar: 'نصوص عن الأمن السيبراني', en: 'Cybersecurity' },
  { id: 'programming', ar: 'نصوص عن البرمجة', en: 'Programming' },
  { id: 'telecom', ar: 'نصوص عن الاتصالات والشبكات', en: 'Telecom & Networks' },
  { id: 'business', ar: 'نصوص عن الأعمال والإدارة', en: 'Business & Management' },
  { id: 'science', ar: 'نصوص علمية وثقافية', en: 'Science & Culture' },
  { id: 'daily', ar: 'نصوص عن الحياة اليومية', en: 'Daily Life' },
  { id: 'advanced', ar: 'نصوص احترافية بمستوى متقدم', en: 'Advanced Professional' },
]

export const DEFAULT_DIFFICULTIES: DifficultyMeta[] = [
  { level: 1, ar: 'مبتدئ', en: 'Beginner', targetWpm: 20, targetAccuracy: 90 },
  { level: 2, ar: 'متوسط', en: 'Intermediate', targetWpm: 35, targetAccuracy: 93 },
  { level: 3, ar: 'متقدم', en: 'Advanced', targetWpm: 55, targetAccuracy: 95 },
  { level: 4, ar: 'محترف', en: 'Professional', targetWpm: 75, targetAccuracy: 97 },
]
