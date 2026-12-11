import { useMemo, useState } from 'react'
import type { DifficultyMeta, Difficulty, Lang, TestResult, TextItem } from '../lib/types'
import { useApp } from '../context/AppContext'
import { loadUsers } from '../lib/auth'
import { read } from '../lib/storage'
import { summarize } from '../lib/typing'
import { Btn, Card, Chip, Icon, PageTitle, Stat, Tag, fmt, inputCls } from '../components/ui'

type Tab = 'stats' | 'texts' | 'cats' | 'diff'

const blank = (cat: string): Omit<TextItem, 'id'> & { id?: string } => ({ title: '', lang: 'ar', category: cat, difficulty: 1, content: '' })

export default function Admin() {
  const { L, lang: ui, user, texts, categories, catName, diffName, difficulties, saveText, deleteText, addCategory, deleteCategory, setDifficulties, resetCatalog, toast } = useApp()
  const [tab, setTab] = useState<Tab>('stats')
  const [q, setQ] = useState('')
  const [fl, setFl] = useState<Lang | 'all'>('all')
  const [fc, setFc] = useState('all')
  const [edit, setEdit] = useState<(Omit<TextItem, 'id'> & { id?: string }) | null>(null)
  const [catAr, setCatAr] = useState('')
  const [catEn, setCatEn] = useState('')
  const [dd, setDd] = useState<DifficultyMeta[]>(difficulties)

  const usage = useMemo(() => {
    const users = loadUsers()
    const rows = [...users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role })), { id: 'guest', name: 'Guest', email: '—', role: 'guest' }].map((u) => {
      const rs = read<TestResult[]>(`d:${u.id}:results`, [])
      return { ...u, ...summarize(rs), last: rs.length ? rs[rs.length - 1].ts : 0, rs }
    })
    const all = rows.flatMap((r) => r.rs)
    const byCat = new Map<string, number>()
    for (const r of all) if (r.textId) {
      const t = texts.find((x) => x.id === r.textId)
      if (t) byCat.set(t.category, (byCat.get(t.category) ?? 0) + 1)
    }
    const popular = new Map<string, number>()
    for (const r of all) if (r.textId) popular.set(r.textId, (popular.get(r.textId) ?? 0) + 1)
    return { rows, all: summarize(all), users: users.length, byCat: [...byCat.entries()].sort((a, b) => b[1] - a[1]), popular: [...popular.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5) }
  }, [texts])

  const list = useMemo(() => {
    const n = q.trim().toLowerCase()
    return texts.filter((t) => (fl === 'all' || t.lang === fl) && (fc === 'all' || t.category === fc) && (!n || t.title.toLowerCase().includes(n) || t.content.toLowerCase().includes(n)))
  }, [texts, q, fl, fc])

  const submit = () => {
    if (!edit) return
    const r = saveText(edit)
    if (r.ok) { toast(L('تم الحفظ', 'Saved')); setEdit(null) }
    else toast({ title: L('العنوان قصير', 'Title too short'), short: L('النص قصير (10 أحرف على الأقل)', 'Text too short (min 10 chars)'), long: L('النص طويل (حد أقصى 6000)', 'Text too long (max 6000)') }[r.error ?? ''] ?? L('بيانات غير صالحة', 'Invalid data'), 'err')
  }

  if (!user || user.role !== 'admin') return null

  return (
    <div>
      <PageTitle title={L('لوحة الإدارة', 'Admin dashboard')} sub={L('إدارة النصوص والأقسام ومستويات الصعوبة ومتابعة الاستخدام.', 'Manage texts, categories, difficulty levels and usage.')} />
      {user.defaultPw && (
        <Card className="mb-5 border-warn/50 bg-warn/10 p-4 text-sm">
          ⚠️ {L('ما زلت تستخدم كلمة مرور المدير الافتراضية. غيّرها الآن من صفحة الملف الشخصي.', 'You are still using the default admin password. Change it now from your profile page.')}
        </Card>
      )}
      <div className="mb-5 flex flex-wrap gap-2">
        {([['stats', 'إحصائيات الاستخدام', 'Usage stats'], ['texts', 'النصوص', 'Texts'], ['cats', 'الأقسام', 'Categories'], ['diff', 'مستويات الصعوبة', 'Difficulty']] as const).map(([k, a, e]) => <Chip key={k} active={tab === k} onClick={() => setTab(k)}>{L(a, e)}</Chip>)}
      </div>

      {tab === 'stats' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label={L('المستخدمون', 'Users')} value={fmt(usage.users)} icon="user" />
            <Stat label={L('إجمالي الاختبارات', 'Total tests')} value={fmt(usage.all.count)} icon="check" />
            <Stat label={L('إجمالي الكلمات', 'Total words')} value={fmt(usage.all.totalWords)} icon="book" />
            <Stat label={L('متوسط السرعة', 'Avg speed')} value={`${fmt(usage.all.avgWpm, 1)} WPM`} icon="timer" tone="accent" />
          </div>
          <p className="text-xs text-muted">{L('الأرقام تخص هذا المتصفح فقط (تخزين محلي). للإحصائيات الحقيقية لكل الزوار اربط قاعدة بيانات.', 'Numbers cover this browser only (local storage). Connect a database for real, site-wide analytics.')}</p>
          <Card className="overflow-x-auto p-4 sm:p-5">
            <h2 className="mb-3 font-bold">{L('المستخدمون', 'Users')}</h2>
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-xs text-muted"><tr><th className="py-2 text-start font-medium">{L('الاسم', 'Name')}</th><th className="text-start font-medium">{L('البريد', 'Email')}</th><th className="text-start font-medium">{L('الدور', 'Role')}</th><th className="text-start font-medium">{L('اختبارات', 'Tests')}</th><th className="text-start font-medium">{L('الأفضل', 'Best')}</th><th className="text-start font-medium">{L('آخر نشاط', 'Last')}</th></tr></thead>
              <tbody>{usage.rows.map((r) => <tr key={r.id} className="border-t border-line"><td className="py-2 font-medium">{r.name}</td><td dir="ltr" className="text-start text-muted">{r.email}</td><td><Tag tone={r.role === 'admin' ? 'warn' : 'muted'}>{r.role}</Tag></td><td className="tabular-nums">{r.count}</td><td className="tabular-nums">{fmt(r.best, 1)}</td><td dir="ltr" className="text-start text-muted">{r.last ? new Date(r.last).toLocaleDateString('en-GB') : '—'}</td></tr>)}</tbody>
            </table>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5"><h2 className="mb-3 font-bold">{L('الأقسام الأكثر استخداما', 'Most used categories')}</h2>{usage.byCat.length ? usage.byCat.slice(0, 6).map(([c, n]) => <div key={c} className="flex justify-between border-b border-line py-1.5 text-sm last:border-0"><span>{catName(c)}</span><b className="tabular-nums">{n}</b></div>) : <p className="text-sm text-muted">—</p>}</Card>
            <Card className="p-5"><h2 className="mb-3 font-bold">{L('النصوص الأكثر تدريبا', 'Most practised texts')}</h2>{usage.popular.length ? usage.popular.map(([id, n]) => <div key={id} className="flex justify-between border-b border-line py-1.5 text-sm last:border-0"><span>{texts.find((t) => t.id === id)?.title ?? id}</span><b className="tabular-nums">{n}</b></div>) : <p className="text-sm text-muted">—</p>}</Card>
          </div>
        </div>
      )}

      {tab === 'texts' && (
        <div className="space-y-4">
          <Card className="flex flex-wrap items-center gap-2 p-4">
            <input className={`${inputCls} !w-56`} placeholder={L('بحث…', 'Search…')} value={q} onChange={(e) => setQ(e.target.value)} />
            <select className={`${inputCls} !w-auto`} value={fl} onChange={(e) => setFl(e.target.value as Lang | 'all')}><option value="all">{L('كل اللغات', 'All languages')}</option><option value="ar">العربية</option><option value="en">English</option></select>
            <select className={`${inputCls} !w-auto`} value={fc} onChange={(e) => setFc(e.target.value)}><option value="all">{L('كل الأقسام', 'All categories')}</option>{categories.map((c) => <option key={c.id} value={c.id}>{ui === 'ar' ? c.ar : c.en}</option>)}</select>
            <span className="text-xs text-muted">{list.length}/{texts.length}</span>
            <Btn className="ms-auto" onClick={() => setEdit(blank(categories[0]?.id ?? ''))}><Icon name="plus" size={15} /> {L('نص جديد', 'New text')}</Btn>
          </Card>

          {edit && (
            <Card className="fade-in space-y-3 border-accent/40 p-5">
              <h2 className="font-bold">{edit.id ? L('تعديل النص', 'Edit text') : L('إضافة نص', 'Add text')}</h2>
              <input className={inputCls} placeholder={L('العنوان', 'Title')} maxLength={80} value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
              <div className="flex flex-wrap gap-2">
                <select className={`${inputCls} !w-auto`} value={edit.lang} onChange={(e) => setEdit({ ...edit, lang: e.target.value as Lang })}><option value="ar">العربية</option><option value="en">English</option></select>
                <select className={`${inputCls} !w-auto`} value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>{categories.map((c) => <option key={c.id} value={c.id}>{ui === 'ar' ? c.ar : c.en}</option>)}</select>
                <select className={`${inputCls} !w-auto`} value={edit.difficulty} onChange={(e) => setEdit({ ...edit, difficulty: Number(e.target.value) as Difficulty })}>{([1, 2, 3, 4] as const).map((d) => <option key={d} value={d}>{diffName(d)}</option>)}</select>
              </div>
              <textarea className={inputCls} rows={5} maxLength={6000} dir={edit.lang === 'ar' ? 'rtl' : 'ltr'} placeholder={L('محتوى النص…', 'Text content…')} value={edit.content} onChange={(e) => setEdit({ ...edit, content: e.target.value })} />
              <div className="flex items-center gap-2"><Btn onClick={submit}>{L('حفظ', 'Save')}</Btn><Btn variant="ghost" onClick={() => setEdit(null)}>{L('إلغاء', 'Cancel')}</Btn><span className="ms-auto text-xs text-muted">{edit.content.length}/6000</span></div>
            </Card>
          )}

          <Card className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-surface2 text-xs text-muted"><tr><th className="p-3 text-start font-medium">{L('العنوان', 'Title')}</th><th className="text-start font-medium">{L('اللغة', 'Lang')}</th><th className="text-start font-medium">{L('القسم', 'Category')}</th><th className="text-start font-medium">{L('الصعوبة', 'Level')}</th><th className="text-start font-medium">{L('الطول', 'Length')}</th><th /></tr></thead>
              <tbody>
                {list.map((t) => (
                  <tr key={t.id} className="border-t border-line">
                    <td className="p-3 font-medium">{t.title} {t.custom && <Tag tone="accent">{L('مضاف', 'custom')}</Tag>}</td>
                    <td>{t.lang.toUpperCase()}</td><td className="text-muted">{catName(t.category)}</td><td>{diffName(t.difficulty)}</td><td className="tabular-nums">{t.content.length}</td>
                    <td className="p-2 text-end"><div className="flex justify-end gap-1">
                      <button className="rounded-lg p-2 hover:bg-surface2" aria-label="edit" onClick={() => { setEdit({ ...t }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}><Icon name="edit" size={15} /></button>
                      <button className="rounded-lg p-2 text-bad hover:bg-bad/10" aria-label="delete" onClick={() => { if (confirm(L('حذف هذا النص؟', 'Delete this text?'))) { deleteText(t.id); toast(L('تم الحذف', 'Deleted')) } }}><Icon name="trash" size={15} /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {tab === 'cats' && (
        <div className="space-y-4">
          <Card className="space-y-3 p-5">
            <h2 className="font-bold">{L('إضافة قسم جديد', 'Add a category')}</h2>
            <div className="flex flex-wrap gap-2">
              <input className={`${inputCls} !w-60`} placeholder="الاسم بالعربية" maxLength={60} value={catAr} onChange={(e) => setCatAr(e.target.value)} />
              <input className={`${inputCls} !w-60`} placeholder="English name" maxLength={60} dir="ltr" value={catEn} onChange={(e) => setCatEn(e.target.value)} />
              <Btn onClick={() => { if (addCategory(catAr, catEn)) { setCatAr(''); setCatEn(''); toast(L('تمت الإضافة', 'Added')) } else toast(L('أدخل الاسمين (حرفان على الأقل)', 'Enter both names (min 2 chars)'), 'err') }}><Icon name="plus" size={15} /> {L('إضافة', 'Add')}</Btn>
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="mb-3 font-bold">{L('الأقسام الحالية', 'Current categories')} ({categories.length})</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {categories.map((c) => {
                const n = texts.filter((t) => t.category === c.id).length
                return (
                  <div key={c.id} className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2 text-sm">
                    <span>{ui === 'ar' ? c.ar : c.en} <span className="text-xs text-muted">({n})</span></span>
                    <button className="rounded-lg p-1.5 text-bad hover:bg-bad/10" aria-label="delete" onClick={() => { if (!deleteCategory(c.id)) toast(L('احذف نصوص القسم أولا أو انقلها.', 'Delete or move the texts in this category first.'), 'err'); else toast(L('تم الحذف', 'Deleted')) }}><Icon name="trash" size={15} /></button>
                  </div>
                )
              })}
            </div>
          </Card>
          <Btn variant="danger" size="sm" onClick={() => { if (confirm(L('استعادة الكتالوج الأصلي؟ ستُحذف كل تعديلاتك.', 'Restore the original catalogue? All your edits will be lost.'))) { resetCatalog(); setDd(difficulties); toast(L('تمت الاستعادة', 'Restored')) } }}>{L('استعادة الكتالوج الأصلي', 'Restore original catalogue')}</Btn>
        </div>
      )}

      {tab === 'diff' && (
        <Card className="space-y-4 p-5">
          <h2 className="font-bold">{L('مستويات الصعوبة', 'Difficulty levels')}</h2>
          {dd.map((d, i) => (
            <div key={d.level} className="grid items-end gap-2 sm:grid-cols-5">
              <div className="text-sm font-bold">{L('المستوى', 'Level')} {d.level}</div>
              <label className="text-xs text-muted">AR<input className={inputCls} value={d.ar} maxLength={30} onChange={(e) => setDd(dd.map((x, k) => (k === i ? { ...x, ar: e.target.value } : x)))} /></label>
              <label className="text-xs text-muted">EN<input className={inputCls} dir="ltr" value={d.en} maxLength={30} onChange={(e) => setDd(dd.map((x, k) => (k === i ? { ...x, en: e.target.value } : x)))} /></label>
              <label className="text-xs text-muted">WPM<input className={inputCls} type="number" dir="ltr" min={5} max={250} value={d.targetWpm} onChange={(e) => setDd(dd.map((x, k) => (k === i ? { ...x, targetWpm: Number(e.target.value) } : x)))} /></label>
              <label className="text-xs text-muted">%<input className={inputCls} type="number" dir="ltr" min={50} max={100} value={d.targetAccuracy} onChange={(e) => setDd(dd.map((x, k) => (k === i ? { ...x, targetAccuracy: Number(e.target.value) } : x)))} /></label>
            </div>
          ))}
          <Btn onClick={() => { if (dd.some((d) => d.ar.trim().length < 2 || d.en.trim().length < 2)) return toast(L('الأسماء مطلوبة', 'Names are required'), 'err'); setDifficulties(dd); toast(L('تم الحفظ', 'Saved')) }}>{L('حفظ', 'Save')}</Btn>
        </Card>
      )}
    </div>
  )
}
