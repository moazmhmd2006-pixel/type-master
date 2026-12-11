import { Link, useNavigate } from 'react-router-dom'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp, useData } from '../context/AppContext'
import { BADGES } from '../lib/badges'
import { dailyDone } from '../lib/daily'
import { Btn, Card, Empty, Icon, ProgressBar, Stat, Tag, fmt } from '../components/ui'
import { chartTooltipStyle } from '../components/ResultView'

export default function Dashboard() {
  const { L, lang, user, difficulties, diffName } = useApp()
  const { results, summary, level, streak, goals, badges } = useData()
  const nav = useNavigate()

  const hour = new Date().getHours()
  const greet = hour < 12 ? L('صباح الخير', 'Good morning') : hour < 18 ? L('طاب يومك', 'Good afternoon') : L('مساء الخير', 'Good evening')
  const name = user?.name ?? L('ضيفنا الكريم', 'Guest')
  const lv = difficulties.find((d) => d.level === level)
  const nextLv = difficulties.find((d) => d.level === level + 1)
  const done = dailyDone(results)

  const series = results.slice(-30).map((r, i) => ({ n: i + 1, wpm: r.wpm, accuracy: r.accuracy }))
  const earned = BADGES.filter((b) => badges[b.id])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {greet}، <span className="text-accent">{name}</span> 👋
          </h1>
          <p className="mt-1 text-sm text-muted">
            {results.length
              ? L('هذا ملخص تقدمك حتى الآن. واصل التدريب!', 'Here is your progress so far. Keep going!')
              : L('ابدأ أول اختبار لتظهر هنا إحصائياتك.', 'Take your first test and your stats will appear here.')}
          </p>
          {!user && (
            <p className="mt-2 text-xs text-muted">
              <Link to="/register" className="font-semibold text-accent hover:underline">{L('أنشئ حسابا', 'Create an account')}</Link>{' '}
              {L('لحفظ تقدمك وتخصيص أهدافك.', 'to keep your progress and set goals. Guest progress is kept on this device.')}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn size="lg" onClick={() => nav('/test')}><Icon name="play" size={16} /> {L('بدء اختبار جديد', 'Start new test')}</Btn>
          <Btn size="lg" variant="soft" onClick={() => nav('/daily')}><Icon name="flame" size={16} /> {L('التدريب اليومي', 'Daily practice')}</Btn>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4 sm:col-span-2 lg:col-span-1">
          <div className="text-xs font-medium text-muted">{L('مستواك الحالي', 'Current level')}</div>
          <div className="mt-2 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-xl font-black text-accent-fg">{level}</div>
            <div>
              <div className="text-lg font-extrabold">{diffName(level)}</div>
              <div className="text-xs text-muted">{L('الهدف', 'Goal')}: {lv?.targetWpm} WPM · {lv?.targetAccuracy}%</div>
            </div>
          </div>
          {nextLv && <p className="mt-3 text-xs text-muted">{L('للانتقال إلى', 'To reach')} <b>{diffName(level + 1)}</b>: {nextLv.targetWpm} WPM · {nextLv.targetAccuracy}%</p>}
        </Card>
        <Stat label={L('أعلى سرعة', 'Best speed')} value={`${fmt(summary.best, 1)} WPM`} icon="trophy" tone="accent" />
        <Stat label={L('متوسط السرعة', 'Average speed')} value={`${fmt(summary.avgWpm, 1)} WPM`} icon="timer" />
        <Stat label={L('نسبة الدقة', 'Accuracy')} value={`${fmt(summary.avgAcc, 1)}%`} icon="target" tone={summary.avgAcc >= 95 ? 'good' : undefined} />
        <Stat label={L('إجمالي الكلمات', 'Total words')} value={fmt(summary.totalWords)} icon="book" />
        <Stat label={L('اختبارات مكتملة', 'Tests completed')} value={fmt(summary.count)} icon="check" />
        <Stat label={L('أيام متتالية', 'Day streak')} value={`${streak.current} 🔥`} sub={`${L('أطول سلسلة', 'Longest')}: ${streak.longest}`} icon="flame" />
        <Stat label={L('وقت التدريب', 'Practice time')} value={`${fmt(summary.totalHours, 1)} ${L('س', 'h')}`} icon="calendar" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-4 sm:p-6 lg:col-span-2">
          <h2 className="mb-3 font-bold">{L('تطور سرعة الكتابة (آخر 30 اختبارا)', 'Typing speed progress (last 30 tests)')}</h2>
          {series.length > 1 ? (
            <div style={{ direction: 'ltr' }} className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="n" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                  <Tooltip contentStyle={chartTooltipStyle()} />
                  <Line type="monotone" dataKey="wpm" name="WPM" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <Empty icon="chart" title={L('لا توجد بيانات كافية', 'Not enough data yet')} text={L('أكمل اختبارين على الأقل لرؤية الرسم البياني.', 'Complete at least two tests to see the chart.')} action={<Btn onClick={() => nav('/test')}>{L('ابدأ اختبارا', 'Start a test')}</Btn>} />
          )}
        </Card>

        <div className="space-y-4">
          <Card className="p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-bold">{L('مهام اليوم', "Today's tasks")}</h2>
              <Tag tone={done.size === 3 ? 'good' : 'muted'}>{done.size}/3</Tag>
            </div>
            <ProgressBar value={done.size} max={3} tone="good" />
            <Link to="/daily" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
              {L('افتح خطة اليوم', 'Open daily plan')} <Icon name="arrow" size={14} />
            </Link>
          </Card>
          <Card className="p-4 sm:p-5">
            <h2 className="mb-3 font-bold">{L('الشارات', 'Badges')} <span className="text-xs text-muted">({earned.length}/{BADGES.length})</span></h2>
            {earned.length ? (
              <div className="flex flex-wrap gap-2">
                {earned.slice(-8).map((b) => <span key={b.id} title={lang === 'ar' ? b.ar : b.en} className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-xl">{b.icon}</span>)}
              </div>
            ) : <p className="text-sm text-muted">{L('أكمل اختبارك الأول لتحصل على أول شارة.', 'Finish your first test to earn your first badge.')}</p>}
          </Card>
          <Card className="p-4 sm:p-5">
            <div className="text-xs text-muted">{L('هدفك اليومي', 'Your target')}</div>
            <div className="mt-1 font-bold">{goals.wpm} WPM · {goals.accuracy}% · {goals.minutesPerDay} {L('دقيقة/يوم', 'min/day')}</div>
          </Card>
        </div>
      </div>

      <Card className="p-4 sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">{L('آخر الاختبارات', 'Recent tests')}</h2>
          <Link to="/stats" className="text-sm font-semibold text-accent hover:underline">{L('كل الإحصائيات', 'All stats')}</Link>
        </div>
        {results.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="text-xs text-muted">
                <tr className="text-start">
                  <th className="py-2 text-start font-medium">{L('التاريخ', 'Date')}</th>
                  <th className="text-start font-medium">WPM</th>
                  <th className="text-start font-medium">{L('الدقة', 'Accuracy')}</th>
                  <th className="text-start font-medium">{L('النوع', 'Type')}</th>
                  <th className="text-start font-medium">{L('اللغة', 'Lang')}</th>
                </tr>
              </thead>
              <tbody>
                {[...results].reverse().slice(0, 6).map((r) => (
                  <tr key={r.id} className="border-t border-line">
                    <td className="py-2" dir="ltr">{new Date(r.ts).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}</td>
                    <td className="font-bold tabular-nums">{fmt(r.wpm, 1)}</td>
                    <td className="tabular-nums">{fmt(r.accuracy, 1)}%</td>
                    <td><Tag>{r.mode}</Tag></td>
                    <td>{r.lang === 'ar' ? 'AR' : 'EN'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-muted">{L('لا توجد اختبارات بعد.', 'No tests yet.')}</p>}
      </Card>
    </div>
  )
}
