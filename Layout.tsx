import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Icon, type IconName } from './ui'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="TYPE MASTER">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-accent-fg shadow">
        <Icon name="keyboard" size={20} />
      </span>
      <span className="leading-none" dir="ltr">
        <span className="block text-[1.05rem] font-black tracking-tight">TYPE MASTER</span>
        <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-muted">Typing Speed Academy</span>
      </span>
    </Link>
  )
}

function ToastHost() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => dismissToast(t.id)}
          className={`pointer-events-auto fade-in rounded-xl border px-4 py-2.5 text-sm font-medium shadow-lg ${
            t.kind === 'err' ? 'border-bad/40 bg-surface text-bad' : t.kind === 'info' ? 'border-line bg-surface text-fg' : 'border-good/40 bg-surface text-good'
          }`}
        >
          {t.msg}
        </button>
      ))}
    </div>
  )
}

export default function Layout() {
  const { L, lang, setSettings, user, logout } = useApp()
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()

  useEffect(() => {
    setOpen(false)
    setMenu(false)
    window.scrollTo({ top: 0 })
  }, [loc.pathname])

  const links: { to: string; label: string; icon: IconName }[] = [
    { to: '/dashboard', label: L('لوحتي', 'Dashboard'), icon: 'home' },
    { to: '/test', label: L('اختبار السرعة', 'Speed Test'), icon: 'timer' },
    { to: '/library', label: L('المكتبة', 'Library'), icon: 'book' },
    { to: '/levels', label: L('المستويات', 'Levels'), icon: 'layers' },
    { to: '/daily', label: L('التدريب اليومي', 'Daily'), icon: 'calendar' },
    { to: '/stats', label: L('الإحصائيات', 'Stats'), icon: 'chart' },
  ]

  const isDark = (document.documentElement.getAttribute('data-theme') ?? 'dark') === 'dark'
  const toggleTheme = () => setSettings({ theme: isDark ? 'light' : 'dark' })

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-surface2 hover:text-fg'
    }`

  return (
    <div className="flex min-h-svh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[70] focus:m-2 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg">
        {L('تخطي إلى المحتوى', 'Skip to content')}
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkCls}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSettings({ lang: lang === 'ar' ? 'en' : 'ar' })}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-line px-2.5 text-sm font-semibold hover:bg-surface2"
              aria-label={L('تغيير اللغة', 'Switch language')}
            >
              <Icon name="globe" size={16} />
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
            <button onClick={toggleTheme} className="grid h-9 w-9 place-items-center rounded-lg border border-line hover:bg-surface2" aria-label={L('تبديل الوضع', 'Toggle theme')}>
              <Icon name={isDark ? 'sun' : 'moon'} size={17} />
            </button>
            {user ? (
              <div className="relative">
                <button onClick={() => setMenu((m) => !m)} className="flex h-9 items-center gap-2 rounded-lg border border-line px-2.5 text-sm font-semibold hover:bg-surface2" aria-expanded={menu}>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-xs font-bold text-accent-fg">{user.name.slice(0, 1).toUpperCase()}</span>
                  <span className="hidden max-w-24 truncate sm:inline">{user.name}</span>
                </button>
                {menu && (
                  <div className="fade-in absolute end-0 mt-2 w-52 overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-xl">
                    <Link to="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface2"><Icon name="user" size={16} />{L('الملف الشخصي', 'Profile')}</Link>
                    <Link to="/settings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface2"><Icon name="sliders" size={16} />{L('الإعدادات', 'Settings')}</Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface2"><Icon name="shield" size={16} />{L('لوحة الإدارة', 'Admin')}</Link>
                    )}
                    <button
                      onClick={() => { logout(); nav('/') }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-bad hover:bg-surface2"
                    >
                      <Icon name="logout" size={16} />{L('تسجيل الخروج', 'Log out')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="hidden h-9 items-center rounded-lg border border-line px-3 text-sm font-semibold hover:bg-surface2 sm:flex">{L('دخول', 'Log in')}</Link>
                <Link to="/register" className="hidden h-9 items-center rounded-lg bg-accent px-3 text-sm font-semibold text-accent-fg hover:brightness-110 sm:flex">{L('حساب جديد', 'Sign up')}</Link>
              </>
            )}
            <button onClick={() => setOpen((o) => !o)} className="grid h-9 w-9 place-items-center rounded-lg border border-line lg:hidden" aria-label="Menu" aria-expanded={open}>
              <Icon name={open ? 'x' : 'menu'} size={18} />
            </button>
          </div>
        </div>
        {open && (
          <nav className="fade-in border-t border-line bg-bg px-4 py-3 lg:hidden" aria-label="Mobile">
            <div className="grid grid-cols-2 gap-1">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} className={linkCls}>
                  <Icon name={l.icon} size={16} />
                  {l.label}
                </NavLink>
              ))}
              <NavLink to="/settings" className={linkCls}><Icon name="sliders" size={16} />{L('الإعدادات', 'Settings')}</NavLink>
              {user?.role === 'admin' && <NavLink to="/admin" className={linkCls}><Icon name="shield" size={16} />{L('الإدارة', 'Admin')}</NavLink>}
              {!user && (
                <>
                  <NavLink to="/login" className={linkCls}><Icon name="user" size={16} />{L('دخول', 'Log in')}</NavLink>
                  <NavLink to="/register" className={linkCls}><Icon name="plus" size={16} />{L('حساب جديد', 'Sign up')}</NavLink>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-line py-6 text-center text-xs text-muted">
        <div className="mx-auto max-w-7xl px-4">
          © {new Date().getFullYear()} TYPE MASTER — Typing Speed Academy · {L('بياناتك محفوظة على جهازك فقط.', 'Your data is stored only on this device.')}
        </div>
      </footer>
      <ToastHost />
    </div>
  )
}
