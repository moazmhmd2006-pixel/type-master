import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Lang } from '../lib/types'
import { useApp, useData } from '../context/AppContext'
import { LESSONS, lessonConfig } from '../lib/lessons'
import { Btn, Card, Chip, Icon, PageTitle, ProgressBar, Tag, fmt } from '../components/ui'

export default function Levels() {
  const { L, lang: ui, difficulties, diffName } = useApp()
  const { lessons, level } = useData()
  const nav = useNavigate()
  const [lang, setLang] = useState<Lang>(ui)

  const intro: Record<number, [string, string]> = {
    1: ['التدريب على الأحرف والكلمات القصيرة وتحسين الدقة.', 'Letters, short words and accuracy.'],
    2: ['كتابة الجمل والفقرات، تحسين السرعة وتقليل الأخطاء.', 'Sentences and paragraphs, more speed, fewer errors.'],
    3: ['نصوص طويلة، كتابة دون النظر إلى لوحة المفاتيح، واختبارات بوقت محدد.', 'Long texts, blind typing and timed tests.'],
    4: ['نصوص تقنية معقدة ونصوص برمجية واختبارات احترافية لقياس الأداء.', 'Complex technical texts, code and professional benchmarks.'],
  }

  return (
    <div>
      <PageTitle
        title={L('التدريب حسب المستوى', 'Level-based training')}
        sub={L('16 درسا في أربعة مستويات. اجتز الدرس بتحقيق السرعة والدقة المطلوبتين.', '16 lessons across four levels. Pass a lesson by hitting its speed and accuracy targets.')}
        right={<div className="flex gap-2"><Chip active={lang === 'ar'} onClick={() => setLang('ar')}>العربية</Chip><Chip active={lang === 'en'} onClick={() => setLang('en')}>English</Chip></div>}
      />
      <div className="space-y-8">
        {([1, 2, 3, 4] as const).map((lv) => {
          const ls = LESSONS.filter((l) => l.level === lv)
          const passed = ls.filter((l) => lessons[l.id]?.passed).length
          const meta = difficulties.find((d) => d.level === lv)
          return (
            <section key={lv}>
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-lg font-black text-accent-fg">{lv}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-extrabold">{L('المستوى', 'Level')} {lv} – {diffName(lv)}</h2>
                    {level === lv && <Tag tone="accent">{L('مستواك الحالي', 'Your level')}</Tag>}
                    {meta && <Tag>{meta.targetWpm} WPM · {meta.targetAccuracy}%</Tag>}
                  </div>
                  <p className="text-sm text-muted">{L(intro[lv][0], intro[lv][1])}</p>
                </div>
                <div className="w-32 text-xs text-muted"><div className="mb-1 text-end">{passed}/{ls.length}</div><ProgressBar value={passed} max={ls.length} tone="good" /></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ls.map((l) => {
                  const p = lessons[l.id]
                  return (
                    <Card key={l.id} className={`flex flex-col p-4 ${p?.passed ? 'border-good/40' : ''}`}>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold">{L(l.ar, l.en)}</h3>
                        {p?.passed && <span className="grid h-6 w-6 place-items-center rounded-full bg-good text-white"><Icon name="check" size={14} /></span>}
                      </div>
                      <p className="mt-1 text-sm text-muted">{L(l.dAr, l.dEn)}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <Tag tone="accent">≥ {l.wpm} WPM</Tag>
                        <Tag tone="accent">≥ {l.acc}%</Tag>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-4">
                        <span className="text-xs text-muted">
                          {p ? `${L('الأفضل', 'Best')}: ${fmt(p.best, 1)} · ${fmt(p.accuracy, 1)}% · ×${p.attempts}` : L('لم تبدأ بعد', 'Not started')}
                        </span>
                        <Btn size="sm" onClick={() => nav('/play', { state: { config: lessonConfig(l, lang), back: '/levels' } })}>
                          <Icon name="play" size={13} /> {L('ابدأ', 'Start')}
                        </Btn>
                      </div>
                    </Card>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
