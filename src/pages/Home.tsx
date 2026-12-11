import { Link, useNavigate } from 'react-router-dom'
import { useApp, useData } from '../context/AppContext'
import { Btn, Card, Icon, type IconName } from '../components/ui'

export default function Home() {
  const { L, lang, user, texts } = useApp()
  const { results } = useData()
  const nav = useNavigate()

  const quick = (seconds: number) =>
    nav('/play', { state: { config: { lang, mode: 'words', duration: seconds, source: 'test' }, back: '/' } })

  const features: { icon: IconName; t: string; d: string }[] = [
    { icon: 'timer', t: L('اختبار دقيق', 'Accurate tests'), d: L('15 ثانية حتى 5 دقائق أو وقت مخصص، مع WPM وCPM والدقة.', 'From 15 seconds to 5 minutes or custom, with WPM, CPM and accuracy.') },
    { icon: 'book', t: L('مكتبة نصوص ضخمة', 'Huge text library'), d: L(`أكثر من ${texts.length} نصا عربيا وإنجليزيا في 15 قسما.`, `${texts.length}+ Arabic and English texts in 15 categories.`) },
    { icon: 'keyboard', t: L('لوحة مفاتيح تفاعلية', 'Interactive keyboard'), d: L('تضيء الحرف التالي وتوضح الإصبع المناسب لكل مفتاح.', 'Lights the next key and shows which finger to use.') },
    { icon: 'layers', t: L('أربعة مستويات', 'Four levels'), d: L('من الأحرف الأولى حتى النصوص البرمجية الاحترافية.', 'From first letters to professional code texts.') },
    { icon: 'flame', t: L('تدريب يومي وشارات', 'Daily plan & badges'), d: L('تحدٍّ جديد كل يوم وسلسلة أيام متتالية ومكافآت.', 'A new challenge every day, streaks and rewards.') },
    { icon: 'chart', t: L('إحصائيات متقدمة', 'Advanced stats'), d: L('تطور السرعة والدقة ونقاط القوة والضعف أسبوعا بأسبوع.', 'Speed and accuracy trends, strengths and weaknesses.') },
  ]

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-12 text-center shadow-[var(--shadow)] sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: 'radial-gradient(60% 60% at 50% 0%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 70%)' }} />
        <div className="relative mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface2 px-3 py-1 text-xs font-semibold text-muted">
            <Icon name="flame" size={14} className="text-warn" /> {L('مجاني بالكامل · عربي وإنجليزي', 'Completely free · Arabic & English')}
          </span>
          <h1 className="mt-5 text-4xl font-black leading-tight tracking-tight sm:text-6xl">
            {L('اكتب أسرع.', 'Type faster.')} <span className="text-accent">{L('بدقة أعلى.', 'With precision.')}</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted sm:text-lg">
            {L(
              'أكاديمية متكاملة لتعلم الكتابة باللمس: اختبارات، دروس متدرجة، لوحة مفاتيح تفاعلية، وإحصائيات تُظهر تقدمك يوما بيوم.',
              'A complete touch-typing academy: tests, graded lessons, an interactive keyboard and stats that track your progress day by day.',
            )}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Btn size="lg" onClick={() => nav('/test')}>
              <Icon name="play" size={16} /> {L('ابدأ اختبارا الآن', 'Start a test now')}
            </Btn>
            <Btn size="lg" variant="ghost" onClick={() => nav(user || results.length ? '/dashboard' : '/register')}>
              {user || results.length ? L('لوحتي', 'My dashboard') : L('أنشئ حسابا مجانيا', 'Create free account')}
            </Btn>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-muted">{L('اختبار سريع:', 'Quick test:')}</span>
            {[15, 30, 60].map((s) => (
              <button key={s} onClick={() => quick(s)} className="rounded-full border border-line bg-surface2 px-3 py-1 font-semibold hover:border-accent hover:text-accent">
                {s}{L(' ث', 's')}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-center text-2xl font-extrabold">{L('كل ما تحتاجه لتصبح محترفا', 'Everything you need to become a pro')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.t} className="p-5 transition hover:-translate-y-0.5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent"><Icon name={f.icon} /></div>
              <h3 className="mt-3 font-bold">{f.t}</h3>
              <p className="mt-1 text-sm text-muted">{f.d}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        {[
          { n: 1, a: 'مبتدئ', e: 'Beginner', d: L('الأحرف والكلمات القصيرة وبناء الدقة', 'Letters, short words, accuracy') },
          { n: 2, a: 'متوسط', e: 'Intermediate', d: L('جمل وفقرات وتقليل الأخطاء', 'Sentences, paragraphs, fewer errors') },
          { n: 3, a: 'متقدم', e: 'Advanced', d: L('نصوص طويلة وكتابة دون النظر', 'Long texts and blind typing') },
          { n: 4, a: 'محترف', e: 'Professional', d: L('نصوص تقنية وبرمجية واختبارات أداء', 'Technical, code and benchmarks') },
        ].map((l) => (
          <Link key={l.n} to="/levels" className="group">
            <Card className="h-full p-5 transition group-hover:border-accent">
              <div className="text-3xl font-black text-accent">0{l.n}</div>
              <div className="mt-1 font-bold">{L(l.a, l.e)}</div>
              <p className="mt-1 text-sm text-muted">{l.d}</p>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  )
}
