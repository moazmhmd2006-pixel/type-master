import { useState } from 'react'
import type { Lang, TestConfig, TestMode } from '../lib/types'
import { useApp } from '../context/AppContext'
import Runner from '../components/Runner'
import { Btn, Card, Chip, Icon, PageTitle, inputCls } from '../components/ui'

const DURATIONS = [15, 30, 60, 120, 300]

export default function TestPage() {
  const { L, lang: ui, settings, setSettings } = useApp()
  const [lang, setLang] = useState<Lang>(ui)
  const [mode, setMode] = useState<TestMode>('words')
  const [duration, setDuration] = useState<number>(60)
  const [custom, setCustom] = useState(false)
  const [customVal, setCustomVal] = useState('45')
  const [config, setConfig] = useState<TestConfig | null>(null)
  const [runKey, setRunKey] = useState(0)

  const modes: { id: TestMode; ar: string; en: string }[] = [
    { id: 'words', ar: 'كلمات', en: 'Words' },
    { id: 'sentences', ar: 'جمل', en: 'Sentences' },
    { id: 'paragraphs', ar: 'فقرات', en: 'Paragraphs' },
    { id: 'numbers', ar: 'أرقام', en: 'Numbers' },
    { id: 'punctuation', ar: 'علامات ترقيم', en: 'Punctuation' },
    { id: 'symbols', ar: 'رموز', en: 'Symbols' },
  ]

  const customSeconds = Math.round(Number(customVal))
  const customValid = Number.isFinite(customSeconds) && customSeconds >= 5 && customSeconds <= 3600
  const effective = custom ? customSeconds : duration

  const start = () => {
    if (!customValid && custom) return
    setConfig({ lang, mode, duration: effective, source: 'test' })
    setRunKey((k) => k + 1)
  }

  if (config) return <Runner key={runKey} config={config} onExit={() => setConfig(null)} />

  const label = (s: number) => (s >= 60 ? `${s / 60} ${L(s === 120 ? 'دقيقتان' : 'دقائق', 'min')}` : `${s} ${L('ث', 's')}`)
  const durLabel = (s: number) => (s === 120 ? L('دقيقتان', '2 min') : s === 300 ? L('5 دقائق', '5 min') : s === 60 ? L('60 ثانية', '60 s') : `${s} ${L('ثانية', 's')}`)
  void label

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title={L('اختبار سرعة الكتابة', 'Typing Speed Test')}
        sub={L('اختر اللغة والمدة ونوع الاختبار ثم ابدأ. تُحسب السرعة بمعيار 5 أحرف = كلمة.', 'Choose language, duration and test type, then start. Speed uses the standard 5 characters = 1 word.')}
      />
      <Card className="space-y-6 p-5 sm:p-7">
        <section>
          <h2 className="mb-2 text-sm font-bold text-muted">{L('اللغة', 'Language')}</h2>
          <div className="flex gap-2">
            <Chip active={lang === 'ar'} onClick={() => setLang('ar')}>العربية</Chip>
            <Chip active={lang === 'en'} onClick={() => setLang('en')}>English</Chip>
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-sm font-bold text-muted">{L('المدة', 'Duration')}</h2>
          <div className="flex flex-wrap items-center gap-2">
            {DURATIONS.map((d) => (
              <Chip key={d} active={!custom && duration === d} onClick={() => { setCustom(false); setDuration(d) }}>
                {durLabel(d)}
              </Chip>
            ))}
            <Chip active={custom} onClick={() => setCustom(true)}>{L('وقت مخصص', 'Custom')}</Chip>
            {custom && (
              <span className="flex items-center gap-2">
                <input
                  type="number"
                  min={5}
                  max={3600}
                  value={customVal}
                  onChange={(e) => setCustomVal(e.target.value)}
                  className={`${inputCls} !w-24`}
                  aria-label={L('المدة بالثواني', 'Seconds')}
                  dir="ltr"
                />
                <span className="text-sm text-muted">{L('ثانية', 'seconds')}</span>
              </span>
            )}
          </div>
          {custom && !customValid && <p className="mt-2 text-xs text-bad">{L('أدخل قيمة بين 5 و 3600 ثانية.', 'Enter a value between 5 and 3600 seconds.')}</p>}
        </section>

        <section>
          <h2 className="mb-2 text-sm font-bold text-muted">{L('نوع الاختبار', 'Test type')}</h2>
          <div className="flex flex-wrap gap-2">
            {modes.map((m) => (
              <Chip key={m.id} active={mode === m.id} onClick={() => setMode(m.id)}>
                {ui === 'ar' ? m.ar : m.en}
              </Chip>
            ))}
          </div>
        </section>

        <section className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={settings.showKeyboard} onChange={(e) => setSettings({ showKeyboard: e.target.checked })} />
            {L('إظهار لوحة المفاتيح', 'Show keyboard')}
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={settings.fingerGuide} onChange={(e) => setSettings({ fingerGuide: e.target.checked })} />
            {L('توضيح مواضع الأصابع', 'Finger guide')}
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={settings.blockOnError} onChange={(e) => setSettings({ blockOnError: e.target.checked })} />
            {L('منع التقدم عند الخطأ', 'Stop on error')}
          </label>
        </section>

        <Btn size="lg" onClick={start} disabled={custom && !customValid} className="w-full sm:w-auto">
          <Icon name="play" size={16} /> {L('ابدأ الاختبار', 'Start test')}
        </Btn>
      </Card>
    </div>
  )
}
