import type { Metrics, TestResult } from './types'

/**
 * Metric definitions (industry standard):
 *  - A "word" is 5 characters (spaces included) – the same convention used by
 *    Monkeytype / 10FastFingers, and the only fair way to compare Arabic & English.
 *  - WPM (net)  = (correct characters / 5) / minutes
 *  - Raw WPM    = (all typed characters / 5) / minutes
 *  - CPM        = correct characters / minutes
 *  - Accuracy   = (keystrokes - mistakes) / keystrokes. Mistakes stay counted even if
 *                 the user later fixes them with Backspace, so accuracy cannot be gamed.
 *  - Wrong characters are never counted as correct.
 */
export function computeMetrics(args: {
  target: string
  typed: string
  keystrokes: number
  mistakes: number
  seconds: number
}): Metrics {
  const { target, typed, keystrokes, mistakes } = args
  const seconds = Math.max(args.seconds, 0.001)
  const minutes = seconds / 60
  let correct = 0
  const n = Math.min(typed.length, target.length)
  for (let i = 0; i < n; i++) if (typed[i] === target[i]) correct++
  const incorrect = Math.max(0, typed.length - correct)
  const wpm = correct / 5 / minutes
  const rawWpm = typed.length / 5 / minutes
  const cpm = correct / minutes
  const ks = Math.max(keystrokes, typed.length, 1)
  const accuracy = typed.length === 0 && keystrokes === 0 ? 0 : Math.max(0, ((ks - mistakes) / ks) * 100)
  const words = typed.trim() === '' ? 0 : typed.trim().split(/\s+/).length
  return {
    wpm: round1(wpm),
    rawWpm: round1(rawWpm),
    cpm: Math.round(cpm),
    accuracy: round1(accuracy),
    correct,
    incorrect,
    typed: typed.length,
    words,
  }
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10
}

export function fmtDuration(totalSeconds: number, lang: 'ar' | 'en' = 'en'): string {
  const s = Math.round(totalSeconds)
  const m = Math.floor(s / 60)
  const r = s % 60
  if (m === 0) return lang === 'ar' ? `${r} ث` : `${r}s`
  return lang === 'ar' ? `${m} د ${r} ث` : `${m}m ${r}s`
}

// ---------- Aggregations over results ----------

export function dayKey(ts: number): string {
  const d = new Date(ts)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function todayKey(): string {
  return dayKey(Date.now())
}

export function avg(nums: number[]): number {
  if (!nums.length) return 0
  return nums.reduce((a, b) => a + b, 0) / nums.length
}

export function summarize(results: TestResult[]) {
  const best = results.reduce((m, r) => Math.max(m, r.wpm), 0)
  const bestAcc = results.reduce((m, r) => Math.max(m, r.accuracy), 0)
  const totalWords = results.reduce((s, r) => s + r.words, 0)
  const totalSeconds = results.reduce((s, r) => s + r.duration, 0)
  return {
    count: results.length,
    best,
    bestAcc,
    avgWpm: round1(avg(results.map((r) => r.wpm))),
    avgAcc: round1(avg(results.map((r) => r.accuracy))),
    totalWords,
    totalSeconds,
    totalHours: totalSeconds / 3600,
  }
}

export function dailySeries(results: TestResult[]) {
  const map = new Map<string, TestResult[]>()
  for (const r of results) {
    const k = dayKey(r.ts)
    const a = map.get(k)
    if (a) a.push(r)
    else map.set(k, [r])
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([day, rs]) => ({
      day,
      wpm: round1(avg(rs.map((r) => r.wpm))),
      best: Math.max(...rs.map((r) => r.wpm)),
      accuracy: round1(avg(rs.map((r) => r.accuracy))),
      minutes: round1(rs.reduce((s, r) => s + r.duration, 0) / 60),
      tests: rs.length,
    }))
}

function startOfWeek(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - d.getDay()) // week starts Sunday
  return d.getTime()
}

export function weeklySeries(results: TestResult[], weeks = 8) {
  const now = startOfWeek(Date.now())
  const out: { week: string; wpm: number; accuracy: number; tests: number; minutes: number }[] = []
  for (let i = weeks - 1; i >= 0; i--) {
    const from = now - i * 7 * 86400000
    const to = from + 7 * 86400000
    const rs = results.filter((r) => r.ts >= from && r.ts < to)
    const d = new Date(from)
    out.push({
      week: `${d.getMonth() + 1}/${d.getDate()}`,
      wpm: round1(avg(rs.map((r) => r.wpm))),
      accuracy: round1(avg(rs.map((r) => r.accuracy))),
      tests: rs.length,
      minutes: round1(rs.reduce((s, r) => s + r.duration, 0) / 60),
    })
  }
  return out
}

/** Consecutive practice days ending today (or yesterday if today has no practice yet). */
export function streakOf(results: TestResult[]): { current: number; longest: number } {
  const days = new Set(results.map((r) => dayKey(r.ts)))
  const step = (d: Date, delta: number) => {
    d.setDate(d.getDate() + delta)
    return d
  }
  let current = 0
  const cursor = new Date()
  if (!days.has(dayKey(cursor.getTime()))) step(cursor, -1)
  while (days.has(dayKey(cursor.getTime()))) {
    current++
    step(cursor, -1)
  }
  const sorted = [...days].sort()
  let longest = 0
  let run = 0
  let prev: string | null = null
  for (const k of sorted) {
    if (prev) {
      const p = new Date(prev + 'T00:00:00')
      p.setDate(p.getDate() + 1)
      run = dayKey(p.getTime()) === k ? run + 1 : 1
    } else run = 1
    longest = Math.max(longest, run)
    prev = k
  }
  return { current, longest }
}

export function errorCharStats(results: TestResult[], limit = 8) {
  const total: Record<string, number> = {}
  for (const r of results) for (const [c, n] of Object.entries(r.errorChars || {})) total[c] = (total[c] || 0) + n
  return Object.entries(total)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([ch, count]) => ({ ch, count }))
}

export type UserLevel = 1 | 2 | 3 | 4

/** Level is derived from recent performance (average of the last 10 tests). */
export function levelFromResults(results: TestResult[]): UserLevel {
  if (!results.length) return 1
  const recent = results.slice(-10)
  const w = avg(recent.map((r) => r.wpm))
  const a = avg(recent.map((r) => r.accuracy))
  if (w >= 70 && a >= 95) return 4
  if (w >= 45 && a >= 92) return 3
  if (w >= 25 && a >= 88) return 2
  return 1
}

export function scoreOf(r: TestResult): number {
  return Math.round(r.wpm * (r.accuracy / 100))
}
