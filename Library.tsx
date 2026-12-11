import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Difficulty, Lang, LengthClass, TestConfig, TextItem } from '../lib/types'
import { useApp, useData } from '../context/AppContext'
import { Btn, Card, Chip, Empty, Icon, PageTitle, Tag, fmt, inputCls } from '../components/ui'

const lengthOf = (t: TextItem): LengthClass => (t.content.length < 160 ? 'short' : t.content.length < 380 ? 'medium' : 'long')

export default function Library() {
  const { L, lang: ui, texts, categories, catName, diffName, toast } = useApp()
  const { favs, toggleFav } = useData()
  const nav = useNavigate()

  const [q, setQ] = useState('')
  const [lang, setLang] = useState<Lang | 'all'>('all')
  const [diff, setDiff] = useState<Difficulty | 0>(0)
  const [len, setLen] = useState<LengthClass | 'all'>('all')
  const [cat, setCat] = useState('all')
  const [onlyFav, setOnlyFav] = useState(false)
  const [duration, setDuration] = useState(0)
  const [showCustom, setShowCustom] = useState(false)
  const [customText, setCustomText] = useState('')
  const [customLang, setCustomLang] = useState<Lang>(ui)

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return texts.filter((t) => {
      if (lang !== 'all' && t.lang !== lang) return false
      if (diff && t.difficulty !== diff) return false
      if (len !== 'all' && lengthOf(t) !== len) return false
      if (cat !== 'all' && t.category !== cat) return false
      if (onlyFav && !favs.includes(t.id)) return false
      if (needle && !(t.title.toLowerCase().includes(needle) || t.content.toLowerCase().includes(needle))) return false
      return true
    })
  }, [texts, q, lang, diff, len, cat, onlyFav, favs])

  const start = (t: TextItem) => {
    const config: TestConfig = { lang: t.lang, mode: 'paragraphs', duration, textId: t.id, source: 'library' }
    nav('/play', { state: { config, back: '/library' } })
  }
  const random = () => {
    if (!list.length) return toast(L('لا توجد نصوص مطابقة', 'No matching texts'), 'info')
    start(list[Math.floor(Math.random() * list.length)])
  }
  const startCustom = () => {
    const t = customText.trim()
    if (t.length < 10) return toast(L('اكتب 10 أحرف على الأقل', 'Enter at least 10 characters'), 'err')
    if (t.length > 6000) return toast(L('الحد الأقصى 6000 حرف', 'Maximum is 6000 characters'), 'err')
    nav('/play', { state: { config: { lang: customLang, mode: 'paragraphs', duration, customText: t, title: L('نص مخصص', 'Custom text'), source: 'library' } satisfies TestConfig, back: '/library' } })
  }

  const reset = () => { setQ(''); setLang('all'); setDiff(0); setLen('all'); setCat('all'); setOnlyFav(false) }
  const filtered = q || lang !== 'all' || diff || len !== 'all' || cat !== 'all' || onlyFav

  return (
    <div>
      <PageTitle
        title={L('مكتبة النصوص', 'Text Library')}
        sub={L(`${texts.length} نصا تدريبيا في ${categories.length} قسما. اختر ما يناسبك أو دع الحظ يختار.`, `${texts.length} training texts in ${categories.length} categories. Pick one or let luck decide.`)}
        right={<div className="flex gap-2"><Btn onClick={random}><Icon name="shuffle" /> {L('نص عشوائي', 'Random text')}</Btn><Btn variant="ghost" onClick={() => setShowCustom((s) => !s)}><Icon name="edit" /> {L('نصي الخاص', 'My own text')}</Btn></div>}
      />

      {showCustom && (
        <Card className="fade-in mb-5 space-y-3 p-4 sm:p-5">
          <h2 className="font-bold">{L('تدرب على نص من اختيارك', 'Practice your own text')}</h2>
          <textarea value={customText} onChange={(e) => setCustomText(e.target.value)} maxLength={6000} rows={4} className={inputCls} dir="auto" placeholder={L('الصق أو اكتب النص هنا…', 'Paste or type your text here…')} />
          <div className="flex flex-wrap items-center gap-2">
            <Chip active={customLang === 'ar'} onClick={() => setCustomLang('ar')}>العربية</Chip>
            <Chip active={customLang === 'en'} onClick={() => setCustomLang('en')}>English</Chip>
            <span className="text-xs text-muted">{customText.length}/6000</span>
            <Btn className="ms-auto" onClick={startCustom}><Icon name="play" size={14} /> {L('ابدأ', 'Start')}</Btn>
          </div>
        </Card>
      )}

      <Card className="mb-5 space-y-4 p-4 sm:p-5">
        <div className="relative">
          <Icon name="search" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('ابحث في العناوين والمحتوى…', 'Search titles and content…')} className={`${inputCls} !ps-10`} aria-label={L('بحث', 'Search')} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted">{L('اللغة', 'Language')}</span>
          {(['all', 'ar', 'en'] as const).map((l) => <Chip key={l} active={lang === l} onClick={() => setLang(l)}>{l === 'all' ? L('الكل', 'All') : l === 'ar' ? 'العربية' : 'English'}</Chip>)}
          <span className="ms-3 text-xs font-semibold text-muted">{L('الصعوبة', 'Difficulty')}</span>
          <Chip active={diff === 0} onClick={() => setDiff(0)}>{L('الكل', 'All')}</Chip>
          {([1, 2, 3, 4] as const).map((d) => <Chip key={d} active={diff === d} onClick={() => setDiff(d)}>{diffName(d)}</Chip>)}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted">{L('الطول', 'Length')}</span>
          {([['all', 'الكل', 'All'], ['short', 'قصير', 'Short'], ['medium', 'متوسط', 'Medium'], ['long', 'طويل', 'Long']] as const).map(([k, a, e]) => <Chip key={k} active={len === k} onClick={() => setLen(k)}>{L(a, e)}</Chip>)}
          <span className="ms-3 text-xs font-semibold text-muted">{L('الموضوع', 'Topic')}</span>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className={`${inputCls} !w-auto`} aria-label={L('الموضوع', 'Topic')}>
            <option value="all">{L('كل المواضيع', 'All topics')}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{ui === 'ar' ? c.ar : c.en}</option>)}
          </select>
          <Chip active={onlyFav} onClick={() => setOnlyFav((f) => !f)}>★ {L('المفضلة', 'Favorites')}</Chip>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <span className="text-xs font-semibold text-muted">{L('المدة عند البدء', 'Time limit')}</span>
          {[[0, 'بلا حد', 'None'], [30, '30 ث', '30 s'], [60, '60 ث', '60 s'], [120, 'دقيقتان', '2 min']].map(([v, a, e]) => <Chip key={v as number} active={duration === v} onClick={() => setDuration(v as number)}>{L(a as string, e as string)}</Chip>)}
          {filtered && <Btn size="sm" variant="ghost" className="ms-auto" onClick={reset}>{L('مسح التصفية', 'Clear filters')}</Btn>}
        </div>
      </Card>

      <p className="mb-3 text-sm text-muted">{fmt(list.length)} {L('نص', 'texts')}</p>

      {list.length === 0 ? (
        <Empty icon="search" title={L('لا توجد نتائج', 'No results')} text={L('جرّب تغيير كلمات البحث أو إزالة بعض عوامل التصفية.', 'Try different keywords or remove some filters.')} action={<Btn onClick={reset}>{L('مسح التصفية', 'Clear filters')}</Btn>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((t) => {
            const fav = favs.includes(t.id)
            return (
              <Card key={t.id} className="flex flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold leading-snug">{t.title}</h3>
                  <button onClick={() => toggleFav(t.id)} aria-pressed={fav} aria-label={L('إضافة إلى المفضلة', 'Toggle favorite')} className={`shrink-0 rounded-lg p-1.5 hover:bg-surface2 ${fav ? 'text-warn' : 'text-muted'}`}>
                    <Icon name="star" size={18} className={fav ? 'fill-current' : ''} />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Tag tone="accent">{t.lang === 'ar' ? 'العربية' : 'English'}</Tag>
                  <Tag>{diffName(t.difficulty)}</Tag>
                  <Tag>{catName(t.category)}</Tag>
                </div>
                <p dir={t.lang === 'ar' ? 'rtl' : 'ltr'} lang={t.lang} className="mt-3 line-clamp-3 text-sm text-muted">{t.content}</p>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="text-xs text-muted">{fmt(t.content.length)} {L('حرف', 'chars')} · {fmt(t.content.trim().split(/\s+/).length)} {L('كلمة', 'words')}</span>
                  <Btn size="sm" onClick={() => start(t)}><Icon name="play" size={13} /> {L('ابدأ', 'Start')}</Btn>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
