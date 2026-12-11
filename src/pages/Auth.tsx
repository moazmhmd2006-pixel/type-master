import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD } from '../lib/auth'
import { Btn, Card, Field, inputCls } from '../components/ui'

export default function Auth({ mode }: { mode: 'login' | 'register' }) {
  const { L, user, login, register, authReady } = useApp()
  const nav = useNavigate()
  const loc = useLocation()
  const from = (loc.state as { from?: string } | null)?.from ?? '/dashboard'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  if (user) return <Navigate to={from} replace />

  const messages: Record<string, string> = {
    name: L('الاسم يجب أن يكون بين 2 و 40 حرفا.', 'Name must be 2–40 characters.'),
    email: L('البريد الإلكتروني غير صالح.', 'Invalid email address.'),
    password: L('كلمة المرور يجب ألا تقل عن 8 أحرف.', 'Password must be at least 8 characters.'),
    exists: L('هذا البريد مسجل مسبقا.', 'This email is already registered.'),
    invalid: L('البريد أو كلمة المرور غير صحيحة.', 'Incorrect email or password.'),
    error: L('حدث خطأ، حاول مرة أخرى.', 'Something went wrong, please try again.'),
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy || !authReady) return
    setBusy(true)
    setErr('')
    try {
      const res = mode === 'login' ? await login(email, pw) : await register(name, email, pw)
      if (res.ok) nav(from, { replace: true })
      else setErr(messages[res.error])
    } catch {
      setErr(messages.error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card className="p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold">{mode === 'login' ? L('تسجيل الدخول', 'Log in') : L('إنشاء حساب', 'Create account')}</h1>
        <p className="mt-1 text-sm text-muted">
          {mode === 'login' ? L('مرحبا بعودتك! تابع تدريبك.', 'Welcome back! Continue training.') : L('احفظ نتائجك ومفضلتك وأهدافك. تقدمك الحالي كضيف سينتقل معك.', 'Save results, favorites and goals. Your current guest progress will move with you.')}
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          {mode === 'register' && (
            <Field label={L('الاسم', 'Name')}>
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={40} required />
            </Field>
          )}
          <Field label={L('البريد الإلكتروني', 'Email')}>
            <input className={inputCls} type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={120} required />
          </Field>
          <Field label={L('كلمة المرور', 'Password')} hint={mode === 'register' ? L('8 أحرف على الأقل', 'At least 8 characters') : undefined}>
            <input className={inputCls} type="password" dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} maxLength={128} required />
          </Field>
          {err && <p role="alert" className="rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad">{err}</p>}
          <Btn type="submit" size="lg" className="w-full" disabled={busy || !authReady}>
            {busy ? '…' : mode === 'login' ? L('دخول', 'Log in') : L('إنشاء الحساب', 'Create account')}
          </Btn>
        </form>
        <p className="mt-5 text-center text-sm text-muted">
          {mode === 'login' ? (
            <>{L('ليس لديك حساب؟', 'No account yet?')} <Link to="/register" className="font-semibold text-accent hover:underline">{L('سجّل الآن', 'Sign up')}</Link></>
          ) : (
            <>{L('لديك حساب؟', 'Already registered?')} <Link to="/login" className="font-semibold text-accent hover:underline">{L('سجّل الدخول', 'Log in')}</Link></>
          )}
        </p>
        {import.meta.env.DEV && mode === 'login' && (
          <p className="mt-4 rounded-lg bg-surface2 p-3 text-xs text-muted" dir="ltr">
            DEV only — admin: {DEFAULT_ADMIN_EMAIL} / {DEFAULT_ADMIN_PASSWORD}
          </p>
        )}
      </Card>
    </div>
  )
}
