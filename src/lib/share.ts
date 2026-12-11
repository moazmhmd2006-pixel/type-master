import type { TestResult } from './types'

export function shareText(r: TestResult, ar: boolean): string {
  return ar
    ? `TYPE MASTER ⌨️ — سرعتي ${r.wpm} كلمة/د، دقة ${r.accuracy}%، ${r.cpm} حرف/د. هل تستطيع التفوق علي؟`
    : `TYPE MASTER ⌨️ — I typed ${r.wpm} WPM at ${r.accuracy}% accuracy (${r.cpm} CPM). Can you beat it?`
}

export async function shareResult(r: TestResult, ar: boolean): Promise<'shared' | 'copied' | 'failed'> {
  const text = shareText(r, ar)
  try {
    if (navigator.share) {
      await navigator.share({ title: 'TYPE MASTER', text })
      return 'shared'
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return 'failed'
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}

/** Draws a 1200×630 result card and triggers a PNG download. */
export function downloadCard(r: TestResult, ar: boolean): void {
  const c = document.createElement('canvas')
  c.width = 1200
  c.height = 630
  const g = c.getContext('2d')
  if (!g) return
  const grad = g.createLinearGradient(0, 0, 1200, 630)
  grad.addColorStop(0, '#0a0e17')
  grad.addColorStop(1, '#14213f')
  g.fillStyle = grad
  g.fillRect(0, 0, 1200, 630)
  g.fillStyle = '#3b78ff'
  g.fillRect(0, 0, 1200, 8)
  g.textBaseline = 'alphabetic'
  g.fillStyle = '#e8edf7'
  g.font = '700 44px Inter, Cairo, sans-serif'
  g.textAlign = 'left'
  g.fillText('TYPE MASTER', 70, 110)
  g.fillStyle = '#8d99b3'
  g.font = '500 26px Inter, Cairo, sans-serif'
  g.fillText('Typing Speed Academy', 70, 150)
  g.fillStyle = '#e8edf7'
  g.font = '800 220px Inter, sans-serif'
  g.fillText(String(Math.round(r.wpm)), 70, 400)
  g.fillStyle = '#3b78ff'
  g.font = '700 48px Inter, Cairo, sans-serif'
  g.fillText(ar ? 'كلمة / دقيقة' : 'WPM', 70, 470)
  const items: [string, string][] = [
    [ar ? 'الدقة' : 'Accuracy', `${r.accuracy}%`],
    ['CPM', String(r.cpm)],
    [ar ? 'الأخطاء' : 'Errors', String(r.incorrect)],
    [ar ? 'المدة' : 'Duration', `${Math.round(r.duration)}s`],
  ]
  items.forEach(([k, v], i) => {
    const x = 640
    const y = 230 + i * 85
    g.fillStyle = '#8d99b3'
    g.font = '500 28px Inter, Cairo, sans-serif'
    g.fillText(k, x, y)
    g.fillStyle = '#e8edf7'
    g.font = '700 44px Inter, sans-serif'
    g.fillText(v, x + 260, y + 4)
  })
  g.fillStyle = '#8d99b3'
  g.font = '500 24px Inter, sans-serif'
  g.fillText(new Date(r.ts).toLocaleDateString('en-GB'), 70, 580)
  const a = document.createElement('a')
  a.download = `type-master-${Math.round(r.wpm)}wpm.png`
  a.href = c.toDataURL('image/png')
  a.click()
}
