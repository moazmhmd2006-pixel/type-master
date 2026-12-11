import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Lang } from '../lib/types'
import { useApp, useData } from '../context/AppContext'
import { dailyDone, dailyPlan, minutesToday } from '../lib/daily'
import { dayKey } from '../lib/typing'
import { BADGES } from '../lib/badges'
import { Btn, Card, Chip, Icon, PageTitle, ProgressBar, Stat, Tag, fmt } from '../components/ui'

export default function Daily() {
  const { L, lang: ui, texts } = useApp()
  const { results, goals, streak, badges } = useData()
  const nav = useNavigate()
  const [lang, setLang] = useState<Lang>(ui)

  const plan = useMemo(() => dailyPlan(lang, goals, texts), [lang, goals, texts])
  const done = dailyDone(results)
  const mins = minutesToday(results)
  const suggested = plan.reduce((s, t) => s + t.minutes, 0)

  const days = useMemo(() => {
    const set = new Set(results.map((r) => dayKey(r.ts)))
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (13 - i))
      return { key: dayKey(d.getTime()), label: d.getDate(), on: set.has(dayKey(d.getTime())), today: i === 13 }
    })
  }, [results])

  const locked = BADGES.filter((b) => !badges[b.id])
  const earned = BADGES.filter((b) => badges[b.id])

  return (
    <div>
      <PageTitle
        title={L('التدريب اليومي', 'Daily training')}
        sub={L('تحدٍّ جديد كل يوم. أكمل المهام الثلاث للحفاظ على سلسلتك وكسب الشارات.', 'A new challenge every day. Finish all three tasks to keep your streak and earn badges.')}
        right={<div className="flex gap-2"><Chip active={lang === 'ar'} onClick={() => setLang('ar')}>العربية</Chip><Chip active={lang === 'en'} onClick={() => setLang('en')}>English</Chip></div>}
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={L('السلسلة الحالية', 'Current streak')} value={`${streak.current} ${L('يوم', 'd')} 🔥`} sub={`${L('الأطول', 'Longest')}: ${streak.longest}`} icon="flame" />
        <Stat label={L('هدف السرعة اليومي', 'Daily speed goal')} value={`${goals.wpm} WPM`} sub={`${L('الدقة', 'Accuracy')} ≥ ${goals.accuracy}%`} icon="target" tone="accent" />
        <Stat label={L('مدة التدريب المقترحة', 'Suggested time')} value={`${suggested} ${L('د', 'min')}`} sub={L('للمهام الثلاث', 'for the three tasks')} icon="timer" />
        <Card className="p-4">
          <div className="text-xs font-medium text-muted">{L('تدريب اليوم', 'Practised today')}</div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums" dir="ltr" style={{ textAlign: 'start' }}>{fmt(mins, 1)} / {goals.minutesPerDay} {L('د', 'min')}</div>
          <div className="mt-2"><ProgressBar value={mins} max={goals.minutesPerDay} tone="good" /></div>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plan.map((t, i) => {
          const ok = done.has(t.id)
          return (
            <Card key={t.id} className={`flex flex-col p-5 ${ok ? 'border-good/50' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted">{L('المهمة', 'Task')} {i + 1}</span>
                {ok ? <Tag tone="good">{L('مكتملة ✓', 'Done ✓')}</Tag> : <Tag>{t.minutes} {L('د', 'min')}</Tag>}
              </div>
              <h3 className="mt-2 text-lg font-extrabold">{L(t.ar, t.en)}</h3>
              <p className="mt-1 text-sm text-muted">{L(t.dAr, t.dEn)}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Tag tone="accent">≥ {t.targetWpm} WPM</Tag>
                <Tag tone="accent">≥ {t.targetAcc}%</Tag>
              </div>
              <Btn className="mt-auto" variant={ok ? 'ghost' : 'primary'} onClick={() => nav('/play', { state: { config: t.config, back: '/daily' } })}>
                <Icon name={ok ? 'refresh' : 'play'} size={15} /> {ok ? L('أعد المحاولة', 'Try again') : L('ابدأ المهمة', 'Start task')}
              </Btn>
            </Card>
          )
        })}
      </div>

      {done.size === 3 && (
        <Card className="mt-4 border-good/40 bg-good/10 p-4 text-center font-semibold text-good">
          🎉 {L('أحسنت! أنهيت تدريب اليوم كاملا. عد غدا لتحدٍّ جديد.', 'Great job! You finished today’s plan. Come back tomorrow for a new challenge.')}
        </Card>
      )}

      <Card className="mt-6 p-5">
        <h2 className="mb-3 font-bold">{L('آخر 14 يوما', 'Last 14 days')}</h2>
        <div className="flex flex-wrap gap-2" dir="ltr">
          {days.map((d) => (
            <div key={d.key} title={d.key} className={`grid h-9 w-9 place-items-center rounded-lg text-xs font-bold ${d.on ? 'bg-accent text-accent-fg' : 'bg-surface2 text-muted'} ${d.today ? 'ring-2 ring-accent/50' : ''}`}>
              {d.label}
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-6 p-5">
        <h2 className="mb-1 font-bold">{L('المكافآت والشارات', 'Rewards & badges')} <span className="text-xs font-normal text-muted">({earned.length}/{BADGES.length})</span></h2>
        <p className="mb-4 text-sm text-muted">{L('اكسب الشارات بتحقيق أهدافك.', 'Earn badges by reaching your goals.')}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...earned, ...locked].map((b) => {
            const on = Boolean(badges[b.id])
            return (
              <div key={b.id} className={`flex items-center gap-3 rounded-xl border border-line p-3 ${on ? 'bg-accent-soft' : 'opacity-55'}`}>
                <span className={`text-2xl ${on ? '' : 'grayscale'}`}>{b.icon}</span>
                <div className="min-w-0">
                  <div className="text-sm font-bold">{L(b.ar, b.en)}</div>
                  <div className="text-xs text-muted">{L(b.dAr, b.dEn)}</div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
