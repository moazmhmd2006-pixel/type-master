import type { Goals, Lang, TestConfig, TestResult, TextItem } from './types'
import { dayKey, todayKey } from './typing'

export type DailyId = 'warmup' | 'text' | 'speed'

export interface DailyTask {
  id: DailyId
  ar: string
  en: string
  dAr: string
  dEn: string
  minutes: number
  targetWpm: number
  targetAcc: number
  config: TestConfig
}

function seedOf(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Same plan for everyone on a given day: a deterministic text pick + goals-based targets. */
export function dailyPlan(lang: Lang, goals: Goals, texts: TextItem[], key: string = todayKey()): DailyTask[] {
  const seed = seedOf(key + lang)
  const pool = texts.filter((t) => t.lang === lang && t.category !== 'programming' && t.difficulty <= 3 && t.content.length >= 120)
  const item = pool.length ? pool[seed % pool.length] : undefined
  const speedMode = (['sentences', 'words', 'paragraphs'] as const)[seed % 3]
  const base = { lang, source: 'daily' as const }
  return [
    {
      id: 'warmup',
      ar: 'إحماء 30 ثانية', en: '30-second warm-up',
      dAr: 'كلمات سهلة لتسخين أصابعك بدقة لا تقل عن 90%.', dEn: 'Easy words to warm up your fingers with at least 90% accuracy.',
      minutes: 1,
      targetWpm: Math.max(8, Math.round(goals.wpm * 0.6)),
      targetAcc: 90,
      config: { ...base, mode: 'words', duration: 30, dailyTask: 'warmup', title: lang === 'ar' ? 'إحماء' : 'Warm-up', targetWpm: Math.max(8, Math.round(goals.wpm * 0.6)), targetAccuracy: 90 },
    },
    {
      id: 'text',
      ar: 'نص اليوم', en: 'Text of the day',
      dAr: item ? `«${item.title}» — أكمل النص كاملا.` : 'أكمل نص اليوم كاملا.',
      dEn: item ? `“${item.title}” — finish the whole text.` : 'Finish the text of the day.',
      minutes: 3,
      targetWpm: Math.max(10, Math.round(goals.wpm * 0.8)),
      targetAcc: goals.accuracy - 2,
      config: {
        ...base, mode: 'paragraphs', duration: 0, dailyTask: 'text', textId: item?.id,
        title: item?.title, targetWpm: Math.max(10, Math.round(goals.wpm * 0.8)), targetAccuracy: goals.accuracy - 2,
      },
    },
    {
      id: 'speed',
      ar: 'تحدي السرعة 60 ثانية', en: '60-second speed challenge',
      dAr: `حقق ${goals.wpm} كلمة/د على الأقل مع دقة ${goals.accuracy - 4}%.`,
      dEn: `Reach at least ${goals.wpm} WPM with ${goals.accuracy - 4}% accuracy.`,
      minutes: 2,
      targetWpm: goals.wpm,
      targetAcc: goals.accuracy - 4,
      config: {
        ...base, mode: speedMode, duration: 60, dailyTask: 'speed', title: lang === 'ar' ? 'تحدي السرعة' : 'Speed challenge',
        targetWpm: goals.wpm, targetAccuracy: goals.accuracy - 4,
      },
    },
  ]
}

export function dailyDone(results: TestResult[], key: string = todayKey()): Set<DailyId> {
  const out = new Set<DailyId>()
  for (const r of results)
    if (r.mode === 'daily' && r.passed && r.dailyTask && dayKey(r.ts) === key) out.add(r.dailyTask as DailyId)
  return out
}

/** Number of days on which all three daily tasks were completed. */
export function fullDailyDays(results: TestResult[]): number {
  const byDay = new Map<string, Set<string>>()
  for (const r of results)
    if (r.mode === 'daily' && r.passed && r.dailyTask) {
      const k = dayKey(r.ts)
      const s = byDay.get(k) ?? new Set<string>()
      s.add(r.dailyTask)
      byDay.set(k, s)
    }
  let n = 0
  for (const s of byDay.values()) if (s.size >= 3) n++
  return n
}

export function minutesToday(results: TestResult[]): number {
  const k = todayKey()
  return results.filter((r) => dayKey(r.ts) === k).reduce((s, r) => s + r.duration, 0) / 60
}
