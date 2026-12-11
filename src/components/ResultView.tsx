import { CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Bar } from 'recharts'
import type { TestConfig, TestResult } from '../lib/types'
import { useApp } from '../context/AppContext'
import { BADGES } from '../lib/badges'
import { downloadCard, shareResult } from '../lib/share'
import { fmtDuration } from '../lib/typing'
import { Btn, Card, Icon, Stat, Tag, fmt } from './ui'

interface Props {
  result: TestResult
  config: TestConfig
  newBadges: string[]
  saved: boolean
  onRetry: () => void
  onNew: () => void
  onExit: () => void
}

export function chartTooltipStyle() {
  return {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    color: 'var(--fg)',
    fontSize: 12,
  }
}

export default function ResultView({ result: r, config, newBadges, saved, onRetry, onNew, onExit }: Props) {
  const { L, lang, toast, texts } = useApp()
  const ar = lang === 'ar'

  const verdict = (() => {
    if (r.wpm >= 80) return L('أداء احترافي! سرعتك تضاهي المحترفين.', 'Professional level! You type like a pro.')
    if (r.wpm >= 55) return L('أداء ممتاز، واصل التدريب لرفع الدقة والسرعة.', 'Excellent work. Keep going to polish speed and accuracy.')
    if (r.wpm >= 35) return L('أداء جيد جدا، أنت على الطريق الصحيح.', 'Very good — you are on the right track.')
    if (r.wpm >= 20) return L('بداية جيدة. ركز على الدقة أولا وستأتي السرعة.', 'A solid start. Focus on accuracy first; speed follows.')
    return L('لا بأس! التدريب اليومي القصير سيحسن نتيجتك بسرعة.', 'No worries — short daily practice will lift your score quickly.')
  })()

  const targetMet = config.targetWpm != null || config.targetAccuracy != null ? r.passed : null
  const errs = Object.entries(r.errorChars).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const sourceText = config.textId ? texts.find((t) => t.id === config.textId)?.title : undefined

  const data = r.samples.map((s, i, a) => ({
    t: s.t,
    wpm: s.wpm,
    raw: s.raw,
    err: i === 0 ? s.errors : Math.max(0, s.errors - a[i - 1].errors),
  }))

  return (
    <div className="fade-in space-y-5">
      <Card className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold">{L('نتيجة الاختبار', 'Test result')}</h2>
              {sourceText && <Tag>{sourceText}</Tag>}
              {targetMet === true && <Tag tone="good">{L('تم تحقيق الهدف ✓', 'Target reached ✓')}</Tag>}
              {targetMet === false && <Tag tone="warn">{L('لم يتحقق الهدف بعد', 'Target not reached yet')}</Tag>}
            </div>
            <p className="mt-1 text-sm text-muted">{verdict}</p>
            {config.targetWpm != null && (
              <p className="mt-1 text-xs text-muted">
                {L('الهدف', 'Target')}: {config.targetWpm} WPM · {config.targetAccuracy}%
              </p>
            )}
          </div>
          <div className="text-end" dir="ltr">
            <div className="text-6xl font-black leading-none text-accent tabular-nums sm:text-7xl">{fmt(r.wpm, 0)}</div>
            <div className="mt-1 text-xs font-semibold tracking-widest text-muted">WPM</div>
          </div>
        </div>
        {!saved && (
          <p className="mt-3 rounded-lg bg-warn/10 px-3 py-2 text-sm text-warn">
            {L('النتيجة قصيرة جدا فلم تُحفظ في الإحصائيات.', 'This run was too short, so it was not saved to your stats.')}
          </p>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="WPM" sub={L('كلمات في الدقيقة', 'Words per minute')} value={fmt(r.wpm, 1)} icon="timer" tone="accent" />
        <Stat label="CPM" sub={L('أحرف في الدقيقة', 'Characters per minute')} value={fmt(r.cpm)} icon="keyboard" />
        <Stat label="Accuracy" sub={L('نسبة الدقة', 'Accuracy')} value={`${fmt(r.accuracy, 1)}%`} icon="target" tone={r.accuracy >= 95 ? 'good' : r.accuracy < 85 ? 'bad' : undefined} />
        <Stat label="Test Duration" sub={L('مدة الاختبار', 'Duration')} value={fmtDuration(r.duration, lang)} icon="calendar" />
        <Stat label="Correct Characters" sub={L('الأحرف الصحيحة', 'Correct characters')} value={fmt(r.correct)} tone="good" />
        <Stat label="Incorrect Characters" sub={L('الأحرف الخاطئة', 'Incorrect characters')} value={fmt(r.incorrect)} tone={r.incorrect ? 'bad' : undefined} />
        <Stat label="Total Words" sub={L('إجمالي الكلمات', 'Total words')} value={fmt(r.words)} />
        <Stat label="Raw WPM" sub={L('السرعة الخام (بدون خصم)', 'Raw speed (no penalty)')} value={fmt(r.rawWpm, 1)} />
      </div>

      {data.length > 1 && (
        <Card className="p-4 sm:p-6">
          <h3 className="mb-3 font-bold">{L('السرعة خلال الاختبار', 'Speed over time')}</h3>
          <div style={{ direction: 'ltr' }} className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="t" tick={{ fill: 'var(--muted)', fontSize: 11 }} tickFormatter={(v: number) => `${v}s`} />
                <YAxis yAxisId="l" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <YAxis yAxisId="r" orientation="right" allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <Tooltip contentStyle={chartTooltipStyle()} labelFormatter={(v) => `${v}s`} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar yAxisId="r" dataKey="err" name={ar ? 'أخطاء' : 'Errors'} fill="var(--bad)" opacity={0.7} barSize={6} />
                <Line yAxisId="l" type="monotone" dataKey="raw" name="Raw" stroke="var(--muted)" dot={false} strokeWidth={1.5} strokeDasharray="4 3" />
                <Line yAxisId="l" type="monotone" dataKey="wpm" name="WPM" stroke="var(--accent)" dot={false} strokeWidth={2.5} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {errs.length > 0 && (
        <Card className="p-4 sm:p-6">
          <h3 className="mb-3 font-bold">{L('الأحرف التي أخطأت فيها', 'Characters you missed')}</h3>
          <div className="flex flex-wrap gap-2">
            {errs.map(([ch, n]) => (
              <span key={ch} className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface2 px-3 py-1.5">
                <span className="min-w-4 text-center text-lg font-bold" dir="auto">{ch === ' ' ? '␣' : ch}</span>
                <span className="text-xs font-semibold text-bad">×{n}</span>
              </span>
            ))}
          </div>
        </Card>
      )}

      {newBadges.length > 0 && (
        <Card className="border-accent/40 bg-accent-soft p-4 sm:p-6">
          <h3 className="mb-3 font-bold">🎉 {L('شارات جديدة!', 'New badges!')}</h3>
          <div className="flex flex-wrap gap-3">
            {newBadges.map((id) => {
              const b = BADGES.find((x) => x.id === id)
              if (!b) return null
              return (
                <div key={id} className="flex items-center gap-3 rounded-xl bg-surface px-4 py-2.5">
                  <span className="text-2xl">{b.icon}</span>
                  <div>
                    <div className="text-sm font-bold">{ar ? b.ar : b.en}</div>
                    <div className="text-xs text-muted">{ar ? b.dAr : b.dEn}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        <Btn onClick={onRetry}>
          <Icon name="refresh" /> {L('إعادة الاختبار', 'Retry')}
        </Btn>
        <Btn variant="soft" onClick={onNew}>
          <Icon name="shuffle" /> {L('نص جديد', 'New text')}
        </Btn>
        <Btn
          variant="ghost"
          onClick={async () => {
            const res = await shareResult(r, ar)
            if (res === 'copied') toast(L('تم نسخ النتيجة', 'Result copied to clipboard'))
            else if (res === 'failed') toast(L('تعذرت المشاركة', 'Could not share'), 'err')
          }}
        >
          <Icon name="share" /> {L('مشاركة النتيجة', 'Share result')}
        </Btn>
        <Btn variant="ghost" onClick={() => downloadCard(r, ar)}>
          <Icon name="download" /> {L('حفظ كصورة', 'Save as image')}
        </Btn>
        <Btn variant="ghost" onClick={onExit}>
          {L('رجوع', 'Back')}
        </Btn>
      </div>
    </div>
  )
}
