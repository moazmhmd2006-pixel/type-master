import type { TestResult } from './types'
import { fullDailyDays } from './daily'
import { streakOf } from './typing'

export interface BadgeCtx {
  results: TestResult[]
  lessonsPassed: number
}

export interface Badge {
  id: string
  icon: string
  ar: string
  en: string
  dAr: string
  dEn: string
  check: (c: BadgeCtx) => boolean
}

const best = (c: BadgeCtx) => c.results.reduce((m, r) => Math.max(m, r.wpm), 0)
const hours = (c: BadgeCtx) => c.results.reduce((s, r) => s + r.duration, 0) / 3600

export const BADGES: Badge[] = [
  { id: 'first', icon: '🚀', ar: 'البداية', en: 'First Steps', dAr: 'أكمل أول اختبار.', dEn: 'Complete your first test.', check: (c) => c.results.length >= 1 },
  { id: 'tests10', icon: '🔟', ar: 'عشرة اختبارات', en: 'Ten Tests', dAr: 'أكمل 10 اختبارات.', dEn: 'Complete 10 tests.', check: (c) => c.results.length >= 10 },
  { id: 'tests50', icon: '🏋️', ar: 'مواظب', en: 'Dedicated', dAr: 'أكمل 50 اختبارا.', dEn: 'Complete 50 tests.', check: (c) => c.results.length >= 50 },
  { id: 'wpm30', icon: '⚡', ar: '30 كلمة/د', en: '30 WPM', dAr: 'حقق سرعة 30 كلمة/د.', dEn: 'Reach 30 WPM.', check: (c) => best(c) >= 30 },
  { id: 'wpm50', icon: '🔥', ar: '50 كلمة/د', en: '50 WPM', dAr: 'حقق سرعة 50 كلمة/د.', dEn: 'Reach 50 WPM.', check: (c) => best(c) >= 50 },
  { id: 'wpm70', icon: '💎', ar: '70 كلمة/د', en: '70 WPM', dAr: 'حقق سرعة 70 كلمة/د.', dEn: 'Reach 70 WPM.', check: (c) => best(c) >= 70 },
  { id: 'wpm100', icon: '👑', ar: 'المئة', en: 'Century', dAr: 'حقق سرعة 100 كلمة/د.', dEn: 'Reach 100 WPM.', check: (c) => best(c) >= 100 },
  {
    id: 'precise', icon: '🎯', ar: 'قنّاص', en: 'Sharpshooter',
    dAr: 'دقة 98% أو أكثر في اختبار لا يقل عن 30 كلمة.', dEn: '98%+ accuracy in a test of at least 30 words.',
    check: (c) => c.results.some((r) => r.accuracy >= 98 && r.words >= 30),
  },
  {
    id: 'perfect', icon: '✨', ar: 'بلا أخطاء', en: 'Flawless', dAr: 'دقة 100% في اختبار لا يقل عن 20 كلمة.', dEn: '100% accuracy in a test of at least 20 words.',
    check: (c) => c.results.some((r) => r.accuracy >= 100 && r.words >= 20),
  },
  { id: 'streak3', icon: '📅', ar: 'ثلاثة أيام', en: '3-day streak', dAr: 'تدرب 3 أيام متتالية.', dEn: 'Practice 3 days in a row.', check: (c) => streakOf(c.results).longest >= 3 },
  { id: 'streak7', icon: '🗓️', ar: 'أسبوع كامل', en: '7-day streak', dAr: 'تدرب 7 أيام متتالية.', dEn: 'Practice 7 days in a row.', check: (c) => streakOf(c.results).longest >= 7 },
  { id: 'streak30', icon: '🏆', ar: 'شهر من الالتزام', en: '30-day streak', dAr: 'تدرب 30 يوما متتاليا.', dEn: 'Practice 30 days in a row.', check: (c) => streakOf(c.results).longest >= 30 },
  { id: 'hour1', icon: '⏱️', ar: 'ساعة تدريب', en: 'One hour', dAr: 'اجمع ساعة من وقت الكتابة.', dEn: 'Accumulate one hour of typing.', check: (c) => hours(c) >= 1 },
  { id: 'hour10', icon: '⌛', ar: 'عشر ساعات', en: 'Ten hours', dAr: 'اجمع 10 ساعات من وقت الكتابة.', dEn: 'Accumulate ten hours of typing.', check: (c) => hours(c) >= 10 },
  { id: 'lessons5', icon: '📚', ar: 'طالب مجتهد', en: 'Diligent student', dAr: 'اجتز 5 دروس.', dEn: 'Pass 5 lessons.', check: (c) => c.lessonsPassed >= 5 },
  { id: 'lessons16', icon: '🎓', ar: 'خريج الأكاديمية', en: 'Academy graduate', dAr: 'اجتز جميع الدروس.', dEn: 'Pass every lesson.', check: (c) => c.lessonsPassed >= 16 },
  { id: 'daily1', icon: '☀️', ar: 'تحدي اليوم', en: 'Daily done', dAr: 'أكمل مهام التدريب اليومي الثلاث.', dEn: 'Complete all three daily tasks.', check: (c) => fullDailyDays(c.results) >= 1 },
  { id: 'daily7', icon: '🌟', ar: 'سبعة تحديات', en: 'Seven dailies', dAr: 'أكمل التدريب اليومي في 7 أيام.', dEn: 'Complete the daily plan on 7 days.', check: (c) => fullDailyDays(c.results) >= 7 },
]

export function earnedNow(ctx: BadgeCtx, have: Record<string, number>): string[] {
  return BADGES.filter((b) => !have[b.id] && b.check(ctx)).map((b) => b.id)
}
