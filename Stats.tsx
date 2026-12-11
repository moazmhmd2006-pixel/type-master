import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp, useData } from '../context/AppContext'
import { avg, dailySeries, errorCharStats, fmtDuration, round1, summarize, weeklySeries } from '../lib/typing'
import { Btn, Card, Empty, PageTitle, Stat, Tag, fmt } from '../components/ui'
import { chartTooltipStyle } from '../components/ResultView'

const axis = { fill: 'var(--muted)', fontSize: 11 }

export default function Stats() {
  const { L, lang, toast } = useApp()
  const { results, clearResults } = useData()
  const nav = useNavigate()

  const sum = useMemo(() => summarize(results), [results])
  const daily = useMemo(() => dailySeries(results).slice(-30).map((d) => ({ ...d, day: d.day.slice(5) })), [results])
  const weekly = useMemo(() => weeklySeries(results, 8), [results])
  const errs = useMemo(() => errorCharStats(results.slice(-100), 10), [results])

  const modeStats = useMemo(() => {
    const m = new Map<string, number[]>()
    for (const r of results) {
      const k = `${r.mode}`
      m.set(k, [...(m.get(k) ?? []), r.wpm])
    }
    return [...m.entries()].map(([mode, w]) => ({ mode, wpm: round1(avg(w)), n: w.length })).filter((x) => x.n >= 2).sort((a, b) => b.wpm - a.wpm)
  }, [results])

  const langStats = (['ar', 'en'] as const).map((l) => {
    const rs = results.filter((r) => r.lang === l)
    return { l, n: rs.length, wpm: round1(avg(rs.map((r) => r.wpm))), acc: round1(avg(rs.map((r) => r.accuracy))) }
  })

  const insights = useMemo(() => {
    const out: { good: boolean; text: string }[] = []
    if (results.length < 3) return out
    const recent = results.slice(-5)
    const older = results.slice(-10, -5)
    if (older.length) {
      const d = avg(recent.map((r) => r.wpm)) - avg(older.map((r) => r.wpm))
      out.push(d >= 0 ? { good: true, text: L(`سرعتك ارتفعت بمعدل ${fmt(d, 1)} كلمة/د مقارنة بالاختبارات السابقة.`, `Your speed is up ${fmt(d, 1)} WPM versus earlier tests.`) } : { good: false, text: L(`سرعتك انخفضت ${fmt(-d, 1)} كلمة/د مؤخرا، خذ استراحة وركز على الدقة.`, `Speed dipped ${fmt(-d, 1)} WPM lately — rest and focus on accuracy.`) })
    }
    const acc = avg(recent.map((r) => r.accuracy))
    out.push(acc >= 95 ? { good: true, text: L('دقتك ممتازة (95%+). يمكنك الآن رفع السرعة تدريجيا.', 'Your accuracy is excellent (95%+). Start pushing speed gradually.') } : { good: false, text: L(`دقتك ${fmt(acc, 1)}%: أبطئ قليلا؛ الدقة تسبق السرعة.`, `Accuracy is ${fmt(acc, 1)}%: slow down a little — accuracy comes before speed.`) })
    if (modeStats.length >= 2) {
      out.push({ good: true, text: L(`أفضل أنواعك: ${modeStats[0].mode} (${modeStats[0].wpm} WPM).`, `Your strongest type: ${modeStats[0].mode} (${modeStats[0].wpm} WPM).`) })
      const w = modeStats[modeStats.length - 1]
      out.push({ good: false, text: L(`الأضعف: ${w.mode} (${w.wpm} WPM) — خصص له تدريبا إضافيا.`, `Weakest: ${w.mode} (${w.wpm} WPM) — give it extra practice.`) })
    }
    if (errs[0]) out.push({ good: false, text: L(`أكثر حرف تخطئ فيه: «${errs[0].ch === ' ' ? 'مسافة' : errs[0].ch}» (${errs[0].count} مرة).`, `Most missed character: “${errs[0].ch === ' ' ? 'space' : errs[0].ch}” (${errs[0].count} times).`) })
    return out
  }, [results, modeStats, errs, L])

  if (!results.length)
    return (
      <div>
        <PageTitle title={L('الإحصائيات', 'Statistics')} />
        <Empty icon="chart" title={L('لا توجد إحصائيات بعد', 'No statistics yet')} text={L('أكمل اختبارا واحدا على الأقل وستظهر هنا رسوم تطورك.', 'Complete at least one test and your progress charts will appear here.')} action={<Btn onClick={() => nav('/test')}>{L('ابدأ اختبارا', 'Start a test')}</Btn>} />
      </div>
    )

  const gridProps = { stroke: 'var(--border)', strokeDasharray: '3 3' }
  const margin = { top: 8, right: 8, left: -18, bottom: 0 }

  return (
    <div className="space-y-6">
      <PageTitle title={L('الإحصائيات والتقدم', 'Statistics & progress')} sub={L('كل الأرقام محسوبة من اختباراتك المحفوظة.', 'Every number is computed from your saved tests.')} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={L('أفضل نتيجة', 'Best result')} value={`${fmt(sum.best, 1)} WPM`} tone="accent" icon="trophy" />
        <Stat label={L('متوسط النتائج', 'Average')} value={`${fmt(sum.avgWpm, 1)} WPM`} sub={`${fmt(sum.avgAcc, 1)}%`} icon="timer" />
        <Stat label={L('ساعات التدريب', 'Practice hours')} value={fmt(sum.totalHours, 2)} sub={fmtDuration(sum.totalSeconds, lang)} icon="calendar" />
        <Stat label={L('عدد الاختبارات', 'Tests')} value={fmt(sum.count)} sub={`${fmt(sum.totalWords)} ${L('كلمة', 'words')}`} icon="check" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4 sm:p-6">
          <h2 className="mb-3 font-bold">{L('تطور السرعة يوميا', 'Daily speed')}</h2>
          <div style={{ direction: 'ltr' }} className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={daily} margin={margin}>
                <CartesianGrid {...gridProps} /><XAxis dataKey="day" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={chartTooltipStyle()} /><Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="wpm" name={L('المتوسط', 'Average')} stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="best" name={L('الأفضل', 'Best')} stroke="var(--good)" strokeWidth={1.5} strokeDasharray="4 3" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4 sm:p-6">
          <h2 className="mb-3 font-bold">{L('تطور الدقة', 'Accuracy trend')}</h2>
          <div style={{ direction: 'ltr' }} className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={daily} margin={margin}>
                <CartesianGrid {...gridProps} /><XAxis dataKey="day" tick={axis} /><YAxis domain={[60, 100]} tick={axis} /><Tooltip contentStyle={chartTooltipStyle()} />
                <Line type="monotone" dataKey="accuracy" name={L('الدقة %', 'Accuracy %')} stroke="var(--good)" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4 sm:p-6">
          <h2 className="mb-3 font-bold">{L('مقارنة الأسابيع (آخر 8)', 'Week-by-week (last 8)')}</h2>
          <div style={{ direction: 'ltr' }} className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly} margin={margin}>
                <CartesianGrid {...gridProps} /><XAxis dataKey="week" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={chartTooltipStyle()} /><Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="wpm" name="WPM" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="accuracy" name={L('الدقة %', 'Accuracy %')} fill="var(--good)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4 sm:p-6">
          <h2 className="mb-3 font-bold">{L('دقائق التدريب أسبوعيا', 'Practice minutes per week')}</h2>
          <div style={{ direction: 'ltr' }} className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly} margin={margin}>
                <CartesianGrid {...gridProps} /><XAxis dataKey="week" tick={axis} /><YAxis tick={axis} /><Tooltip contentStyle={chartTooltipStyle()} />
                <Bar dataKey="minutes" name={L('دقائق', 'Minutes')} fill="var(--warn)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-3 font-bold">{L('نقاط القوة والضعف', 'Strengths & weaknesses')}</h2>
          {insights.length ? (
            <ul className="space-y-2">
              {insights.map((i, k) => (
                <li key={k} className={`flex gap-2 rounded-xl px-3 py-2 text-sm ${i.good ? 'bg-good/10' : 'bg-warn/10'}`}>
                  <span>{i.good ? '💪' : '🎯'}</span><span>{i.text}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">{L('أكمل 3 اختبارات على الأقل لنحلل أداءك.', 'Complete at least 3 tests so we can analyse your performance.')}</p>}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {langStats.map((s) => (
              <div key={s.l} className="rounded-xl border border-line p-3 text-sm">
                <div className="font-bold">{s.l === 'ar' ? 'العربية' : 'English'}</div>
                <div className="mt-1 text-muted">{s.n ? `${s.wpm} WPM · ${s.acc}% · ${s.n} ${L('اختبار', 'tests')}` : L('لا بيانات', 'No data')}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-bold">{L('أكثر الأحرف خطأ', 'Most missed keys')}</h2>
          {errs.length ? (
            <div className="space-y-2">
              {errs.map((e) => (
                <div key={e.ch} className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-surface2 text-base font-bold" dir="auto">{e.ch === ' ' ? '␣' : e.ch}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface2"><div className="h-full rounded-full bg-bad" style={{ width: `${(e.count / errs[0].count) * 100}%` }} /></div>
                  <span className="w-8 text-end text-xs tabular-nums text-muted">{e.count}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-muted">{L('لا أخطاء مسجلة. ممتاز!', 'No mistakes recorded. Excellent!')}</p>}
        </Card>
      </div>

      <Card className="p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">{L('سجل الاختبارات', 'Test history')}</h2>
          <Btn size="sm" variant="danger" onClick={() => { if (confirm(L('حذف كل النتائج والشارات والتقدم؟ لا يمكن التراجع.', 'Delete all results, badges and lesson progress? This cannot be undone.'))) { clearResults(); toast(L('تم حذف السجل', 'History cleared')) } }}>{L('حذف السجل', 'Clear history')}</Btn>
        </div>
        <div className="max-h-96 overflow-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="sticky top-0 bg-surface text-xs text-muted">
              <tr><th className="py-2 text-start font-medium">{L('التاريخ', 'Date')}</th><th className="text-start font-medium">WPM</th><th className="text-start font-medium">CPM</th><th className="text-start font-medium">{L('الدقة', 'Acc.')}</th><th className="text-start font-medium">{L('المدة', 'Time')}</th><th className="text-start font-medium">{L('النوع', 'Type')}</th></tr>
            </thead>
            <tbody>
              {[...results].reverse().slice(0, 100).map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="py-2" dir="ltr">{new Date(r.ts).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td className="font-bold tabular-nums">{fmt(r.wpm, 1)}</td><td className="tabular-nums">{r.cpm}</td><td className="tabular-nums">{fmt(r.accuracy, 1)}%</td><td>{fmtDuration(r.duration, lang)}</td><td><Tag>{r.mode}</Tag> <span className="text-xs text-muted">{r.lang.toUpperCase()}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
