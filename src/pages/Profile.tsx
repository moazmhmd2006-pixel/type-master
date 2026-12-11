import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp, useData } from '../context/AppContext'
import { BADGES } from '../lib/badges'
import { LESSONS } from '../lib/lessons'
import { Btn, Card, Empty, Field, Icon, PageTitle, Stat, Tag, fmt, inputCls } from '../components/ui'

export default function Profile() {
  const { L, user, updateName, changePassword, logout, deleteAccount, toast, texts, diffName } = useApp()
  const { goals, setGoals, level, summary, badges, favs, lessonsPassed, streak } = useData()
  const nav = useNavigate()
  const [name, setName] = useState(user?.name ?? '')
  const [g, setG] = useState({ wpm: String(goals.wpm), accuracy: String(goals.accuracy), minutesPerDay: String(goals.minutesPerDay) })
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')

  if (!user)
    return (
      <div className="mx-auto max-w-xl">
        <PageTitle title={L('الملف الشخصي', 'Profile')} />
        <Empty icon="user" title={L('أنت تتصفح كضيف', 'You are browsing as a guest')} text={L('أنشئ حسابا لحفظ نتائجك ومفضلتك وتخصيص أهدافك. تقدمك الحالي سينتقل إلى حسابك.', 'Create an account to keep your results and favorites and set goals. Your current progress moves to your account.')} action={<div className="flex gap-2"><Btn onClick={() => nav('/register')}>{L('إنشاء حساب', 'Sign up')}</Btn><Btn variant="ghost" onClick={() => nav('/login')}>{L('دخول', 'Log in')}</Btn></div>} />
      </div>
    )

  const saveGoals = (e: FormEvent) => {
    e.preventDefault()
    const w = Number(g.wpm), a = Number(g.accuracy), m = Number(g.minutesPerDay)
    if (!(w >= 5 && w <= 250) || !(a >= 60 && a <= 100) || !(m >= 1 && m <= 480)) return toast(L('تحقق من القيم: السرعة 5–250، الدقة 60–100، الدقائق 1–480', 'Check values: speed 5–250, accuracy 60–100, minutes 1–480'), 'err')
    setGoals({ wpm: w, accuracy: a, minutesPerDay: m })
    toast(L('تم حفظ الأهداف', 'Goals saved'))
  }
  const savePw = async (e: FormEvent) => {
    e.preventDefault()
    const r = await changePassword(cur, next)
    if (r.ok) { setCur(''); setNext(''); toast(L('تم تغيير كلمة المرور', 'Password changed')) }
    else toast(r.error === 'password' ? L('كلمة المرور الجديدة قصيرة (8 أحرف على الأقل)', 'New password is too short (min 8)') : L('كلمة المرور الحالية غير صحيحة', 'Current password is incorrect'), 'err')
  }

  const favTexts = texts.filter((t) => favs.includes(t.id))

  return (
    <div className="space-y-6">
      <PageTitle title={L('الملف الشخصي', 'Profile')} />
      <Card className="flex flex-wrap items-center gap-4 p-5">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-accent text-2xl font-black text-accent-fg">{user.name.slice(0, 1).toUpperCase()}</div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-extrabold">{user.name}</h2>{user.role === 'admin' && <Tag tone="warn">Admin</Tag>}<Tag tone="accent">{L('المستوى', 'Level')} {level} · {diffName(level)}</Tag></div>
          <div className="text-sm text-muted" dir="ltr" style={{ textAlign: 'start' }}>{user.email}</div>
          <div className="text-xs text-muted">{L('عضو منذ', 'Member since')} {new Date(user.createdAt).toLocaleDateString('en-GB')}</div>
        </div>
        <Btn variant="ghost" onClick={() => { logout(); nav('/') }}><Icon name="logout" size={16} /> {L('خروج', 'Log out')}</Btn>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={L('أعلى سرعة', 'Best')} value={`${fmt(summary.best, 1)} WPM`} tone="accent" />
        <Stat label={L('اختبارات', 'Tests')} value={fmt(summary.count)} />
        <Stat label={L('دروس مجتازة', 'Lessons passed')} value={`${lessonsPassed}/${LESSONS.length}`} />
        <Stat label={L('أطول سلسلة', 'Longest streak')} value={`${streak.longest} 🔥`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-bold">{L('أهداف التدريب', 'Training goals')}</h2>
          <form onSubmit={saveGoals} className="space-y-3">
            <Field label={L('هدف السرعة (كلمة/دقيقة)', 'Speed goal (WPM)')}><input className={inputCls} type="number" dir="ltr" min={5} max={250} value={g.wpm} onChange={(e) => setG({ ...g, wpm: e.target.value })} /></Field>
            <Field label={L('هدف الدقة (%)', 'Accuracy goal (%)')}><input className={inputCls} type="number" dir="ltr" min={60} max={100} value={g.accuracy} onChange={(e) => setG({ ...g, accuracy: e.target.value })} /></Field>
            <Field label={L('دقائق التدريب يوميا', 'Practice minutes per day')}><input className={inputCls} type="number" dir="ltr" min={1} max={480} value={g.minutesPerDay} onChange={(e) => setG({ ...g, minutesPerDay: e.target.value })} /></Field>
            <Btn type="submit">{L('حفظ الأهداف', 'Save goals')}</Btn>
          </form>
        </Card>
        <Card className="space-y-6 p-5">
          <form onSubmit={(e) => { e.preventDefault(); toast(updateName(name) ? L('تم حفظ الاسم', 'Name saved') : L('الاسم غير صالح', 'Invalid name'), updateName(name) ? 'ok' : 'err') }} className="space-y-3">
            <h2 className="font-bold">{L('الاسم', 'Name')}</h2>
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} aria-label={L('الاسم', 'Name')} />
            <Btn type="submit" variant="soft">{L('حفظ', 'Save')}</Btn>
          </form>
          <form onSubmit={savePw} className="space-y-3 border-t border-line pt-5">
            <h2 className="font-bold">{L('تغيير كلمة المرور', 'Change password')}</h2>
            <input className={inputCls} type="password" dir="ltr" placeholder={L('الحالية', 'Current')} value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" />
            <input className={inputCls} type="password" dir="ltr" placeholder={L('الجديدة (8+ أحرف)', 'New (8+ chars)')} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
            <Btn type="submit" variant="soft" disabled={!cur || !next}>{L('تغيير', 'Change')}</Btn>
          </form>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="mb-3 font-bold">{L('الشارات', 'Badges')} ({BADGES.filter((b) => badges[b.id]).length}/{BADGES.length})</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
          {BADGES.map((b) => (
            <div key={b.id} title={`${L(b.ar, b.en)} — ${L(b.dAr, b.dEn)}`} className={`grid aspect-square place-items-center rounded-xl border border-line text-2xl ${badges[b.id] ? 'bg-accent-soft' : 'opacity-35 grayscale'}`}>{b.icon}</div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">★ {L('نصوصي المفضلة', 'Favorite texts')}</h2><Link to="/library" className="text-sm font-semibold text-accent hover:underline">{L('المكتبة', 'Library')}</Link></div>
        {favTexts.length ? (
          <div className="flex flex-wrap gap-2">{favTexts.map((t) => <Btn key={t.id} size="sm" variant="ghost" onClick={() => nav('/play', { state: { config: { lang: t.lang, mode: 'paragraphs', duration: 0, textId: t.id, source: 'library' }, back: '/profile' } })}>{t.title}</Btn>)}</div>
        ) : <p className="text-sm text-muted">{L('لم تضف نصوصا إلى المفضلة بعد.', 'No favorites yet.')}</p>}
      </Card>

      {user.role !== 'admin' && (
        <Card className="border-bad/30 p-5">
          <h2 className="font-bold text-bad">{L('منطقة الخطر', 'Danger zone')}</h2>
          <p className="mt-1 text-sm text-muted">{L('حذف الحساب يمسح نتائجك وإعداداتك نهائيا من هذا الجهاز.', 'Deleting your account permanently removes your results and data from this device.')}</p>
          <Btn variant="danger" className="mt-3" onClick={() => { if (confirm(L('حذف الحساب نهائيا؟', 'Delete the account permanently?'))) { deleteAccount(); nav('/') } }}>{L('حذف الحساب', 'Delete account')}</Btn>
        </Card>
      )}
    </div>
  )
}
