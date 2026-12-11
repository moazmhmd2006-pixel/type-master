import { useRef } from 'react'
import { useApp } from '../context/AppContext'
import { Btn, Card, Chip, Icon, PageTitle } from '../components/ui'

function Row({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4 last:border-0">
      <div className="min-w-0"><div className="font-semibold">{title}</div>{hint && <div className="text-xs text-muted">{hint}</div>}</div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-7 w-12 rounded-full transition ${on ? 'bg-accent' : 'bg-surface2 border border-line'}`}>
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? 'start-[1.4rem]' : 'start-0.5'}`} />
    </button>
  )
}

export default function Settings() {
  const { L, settings, setSettings, toast } = useApp()
  const file = useRef<HTMLInputElement>(null)

  const exportData = () => {
    const out: Record<string, unknown> = {}
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k || !k.startsWith('tm:') || k === 'tm:users' || k === 'tm:session') continue // never export credentials
      try { out[k] = JSON.parse(localStorage.getItem(k) ?? 'null') } catch { /* skip */ }
    }
    const blob = new Blob([JSON.stringify({ app: 'type-master', v: 1, data: out })], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `type-master-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importData = async (f: File) => {
    try {
      if (f.size > 5_000_000) throw new Error('size')
      const j = JSON.parse(await f.text()) as { app?: string; data?: Record<string, unknown> }
      if (j.app !== 'type-master' || !j.data || typeof j.data !== 'object') throw new Error('format')
      let n = 0
      for (const [k, v] of Object.entries(j.data)) {
        if (!k.startsWith('tm:') || k === 'tm:users' || k === 'tm:session') continue
        localStorage.setItem(k, JSON.stringify(v))
        n++
      }
      toast(L(`تم استيراد ${n} عنصرا. سيُعاد تحميل الصفحة…`, `Imported ${n} items. Reloading…`))
      window.setTimeout(() => location.reload(), 900)
    } catch {
      toast(L('ملف غير صالح', 'Invalid backup file'), 'err')
    }
  }

  const resetAll = () => {
    if (!confirm(L('مسح كل بيانات الموقع من هذا الجهاز (الحسابات والنتائج والإعدادات)؟', 'Erase ALL site data on this device (accounts, results, settings)?'))) return
    Object.keys(localStorage).filter((k) => k.startsWith('tm:')).forEach((k) => localStorage.removeItem(k))
    location.reload()
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title={L('الإعدادات', 'Settings')} />
      <Card className="px-5 sm:px-6">
        <Row title={L('اللغة', 'Interface language')} hint={L('تغيّر الاتجاه RTL/LTR تلقائيا', 'Direction switches RTL/LTR automatically')}>
          <Chip active={settings.lang === 'ar'} onClick={() => setSettings({ lang: 'ar' })}>العربية</Chip>
          <Chip active={settings.lang === 'en'} onClick={() => setSettings({ lang: 'en' })}>English</Chip>
        </Row>
        <Row title={L('المظهر', 'Theme')}>
          {(['dark', 'light', 'system'] as const).map((t) => <Chip key={t} active={settings.theme === t} onClick={() => setSettings({ theme: t })}>{t === 'dark' ? L('داكن', 'Dark') : t === 'light' ? L('فاتح', 'Light') : L('النظام', 'System')}</Chip>)}
        </Row>
        <Row title={L('حجم خط الكتابة', 'Typing font size')} hint={`${settings.fontSize}px`}>
          <input type="range" min={18} max={40} step={2} value={settings.fontSize} onChange={(e) => setSettings({ fontSize: Number(e.target.value) })} className="w-40 accent-[var(--accent)]" aria-label={L('حجم الخط', 'Font size')} />
        </Row>
        <Row title={L('إظهار لوحة المفاتيح', 'Show virtual keyboard')}><Toggle on={settings.showKeyboard} onChange={(v) => setSettings({ showKeyboard: v })} label="keyboard" /></Row>
        <Row title={L('توضيح مواضع الأصابع', 'Finger guide colours')}><Toggle on={settings.fingerGuide} onChange={(v) => setSettings({ fingerGuide: v })} label="fingers" /></Row>
        <Row title={L('منع التقدم عند الخطأ', 'Stop on error')} hint={L('الحرف الخاطئ لا يتقدم المؤشر لكنه يُحتسب خطأ', 'A wrong key does not advance the cursor but still counts as a mistake')}><Toggle on={settings.blockOnError} onChange={(v) => setSettings({ blockOnError: v })} label="block" /></Row>
        <Row title={L('وميض المؤشر', 'Blinking caret')}><Toggle on={settings.caretBlink} onChange={(v) => setSettings({ caretBlink: v })} label="blink" /></Row>
        <Row title={L('أصوات الكتابة', 'Typing sounds')}><Toggle on={settings.sound} onChange={(v) => setSettings({ sound: v })} label="sound" /></Row>
      </Card>

      <Card className="mt-6 px-5 sm:px-6">
        <Row title={L('نسخة احتياطية', 'Backup')} hint={L('صدّر نتائجك وإعداداتك كملف JSON (لا تتضمن كلمات المرور).', 'Export results and settings as JSON (passwords are never included).')}>
          <Btn variant="ghost" size="sm" onClick={exportData}><Icon name="download" size={15} /> {L('تصدير', 'Export')}</Btn>
          <Btn variant="ghost" size="sm" onClick={() => file.current?.click()}><Icon name="upload" size={15} /> {L('استيراد', 'Import')}</Btn>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void importData(f); e.target.value = '' }} />
        </Row>
        <Row title={L('مسح كل البيانات', 'Erase all data')} hint={L('يحذف الحسابات والنتائج والإعدادات من هذا المتصفح.', 'Removes accounts, results and settings from this browser.')}>
          <Btn variant="danger" size="sm" onClick={resetAll}><Icon name="trash" size={15} /> {L('مسح', 'Erase')}</Btn>
        </Row>
      </Card>
    </div>
  )
}
