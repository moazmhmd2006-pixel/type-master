import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type {
  Category, DifficultyMeta, Goals, Lang, LessonProgress, Settings, TestResult, TextItem, TextOverrides, User,
} from '../lib/types'
import { BUILTIN_TEXTS } from '../data/texts'
import { DEFAULT_CATEGORIES, DEFAULT_DIFFICULTIES } from '../data/meta'
import { useStored } from '../lib/useStored'
import { read, remove, uid, write } from '../lib/storage'
import {
  createUser, ensureAdmin, loadUsers, saveUsers, setPassword as setPw, validateCredentials, verifyLogin,
} from '../lib/auth'
import { BADGES, earnedNow } from '../lib/badges'
import { LESSONS } from '../lib/lessons'
import { levelFromResults, streakOf, summarize, type UserLevel } from '../lib/typing'
import { cleanText } from '../lib/generate'

// ───────────────────────── App-level context (settings, auth, catalog) ─────────────────────────

const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  lang: 'ar',
  fontSize: 26,
  sound: false,
  // touch devices already show the OS keyboard, so the on-screen one is off by default there
  showKeyboard: typeof window === 'undefined' || !window.matchMedia('(pointer: coarse)').matches,
  fingerGuide: true,
  blockOnError: false,
  caretBlink: true,
}

const EMPTY_OV: TextOverrides = { added: [], edited: {}, deleted: [], categories: [], hiddenCategories: [] }

export type AuthResult = { ok: true } | { ok: false; error: 'name' | 'email' | 'password' | 'exists' | 'invalid' | 'error' }

interface Toast {
  id: number
  msg: string
  kind: 'ok' | 'err' | 'info'
}

interface AppCtx {
  settings: Settings
  setSettings: (p: Partial<Settings>) => void
  lang: Lang
  L: (ar: string, en: string) => string
  user: User | null
  uid: string
  authReady: boolean
  register: (name: string, email: string, password: string) => Promise<AuthResult>
  login: (email: string, password: string) => Promise<AuthResult>
  logout: () => void
  updateName: (name: string) => boolean
  changePassword: (current: string, next: string) => Promise<AuthResult>
  deleteAccount: () => void
  texts: TextItem[]
  categories: Category[]
  difficulties: DifficultyMeta[]
  saveText: (t: Omit<TextItem, 'id'> & { id?: string }) => { ok: boolean; error?: string }
  deleteText: (id: string) => void
  addCategory: (ar: string, en: string) => boolean
  deleteCategory: (id: string) => boolean
  setDifficulties: (d: DifficultyMeta[]) => void
  resetCatalog: () => void
  toasts: Toast[]
  toast: (msg: string, kind?: Toast['kind']) => void
  dismissToast: (id: number) => void
  catName: (id: string) => string
  diffName: (level: number) => string
}

const AppContext = createContext<AppCtx | null>(null)

export function useApp(): AppCtx {
  const c = useContext(AppContext)
  if (!c) throw new Error('useApp outside provider')
  return c
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useStored<Settings>('ui', DEFAULT_SETTINGS)
  const [sessionId, setSessionId] = useStored<string | null>('session', null)
  const [users, setUsers] = useState<User[]>(() => loadUsers())
  const [authReady, setAuthReady] = useState(false)
  const [ov, setOv] = useStored<TextOverrides>('catalog', EMPTY_OV)
  const [diffs, setDiffs] = useStored<DifficultyMeta[]>('difficulties', DEFAULT_DIFFICULTIES)
  const [toasts, setToasts] = useState<Toast[]>([])

  const s: Settings = useMemo(() => {
    const merged = { ...DEFAULT_SETTINGS, ...settings }
    merged.fontSize = clamp(Number(merged.fontSize) || 26, 16, 44)
    return merged
  }, [settings])
  const lang = s.lang

  // theme / language / direction applied to <html>
  useEffect(() => {
    const root = document.documentElement
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const apply = () => {
      const t = s.theme === 'system' ? (mq.matches ? 'light' : 'dark') : s.theme
      root.setAttribute('data-theme', t)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#0a0e17' : '#f4f6fb')
    }
    apply()
    root.lang = s.lang
    root.dir = s.lang === 'ar' ? 'rtl' : 'ltr'
    document.title = s.lang === 'ar' ? 'TYPE MASTER – أكاديمية سرعة الكتابة' : 'TYPE MASTER – Typing Speed Academy'
    if (s.theme === 'system') {
      mq.addEventListener('change', apply)
      return () => mq.removeEventListener('change', apply)
    }
  }, [s.theme, s.lang])

  useEffect(() => {
    void ensureAdmin().then(() => {
      setUsers(loadUsers())
      setAuthReady(true)
    })
  }, [])

  const user = useMemo(() => users.find((u) => u.id === sessionId) ?? null, [users, sessionId])
  const userId = user ? user.id : 'guest'

  const setSettings = useCallback((p: Partial<Settings>) => setSettingsState((prev) => ({ ...prev, ...p })), [setSettingsState])
  const L = useCallback((ar: string, en: string) => (lang === 'ar' ? ar : en), [lang])

  const toast = useCallback((msg: string, kind: Toast['kind'] = 'ok') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t.slice(-3), { id, msg, kind }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800)
  }, [])
  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  // ── auth ──
  const register = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      const bad = validateCredentials(name, email, password)
      if (bad) return { ok: false, error: bad }
      const res = await createUser(name, email, password)
      if (res === 'exists') return { ok: false, error: 'exists' }
      // carry guest progress over to the new account
      for (const k of ['results', 'favs', 'goals', 'lessons', 'badges']) {
        const v = read<unknown>(`d:guest:${k}`, null)
        if (v !== null) {
          write(`d:${res.id}:${k}`, v)
          remove(`d:guest:${k}`)
        }
      }
      setUsers(loadUsers())
      setSessionId(res.id)
      return { ok: true }
    },
    [setSessionId],
  )

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const bad = validateCredentials(null, email, null)
      if (bad || !password) return { ok: false, error: 'invalid' }
      const u = await verifyLogin(email, password)
      if (!u) return { ok: false, error: 'invalid' }
      setUsers(loadUsers())
      setSessionId(u.id)
      return { ok: true }
    },
    [setSessionId],
  )

  const logout = useCallback(() => setSessionId(null), [setSessionId])

  const updateName = useCallback(
    (name: string) => {
      if (!user || validateCredentials(name, 'a@b.co', null) === 'name') return false
      const all = loadUsers().map((u) => (u.id === user.id ? { ...u, name: name.trim() } : u))
      saveUsers(all)
      setUsers(all)
      return true
    },
    [user],
  )

  const changePassword = useCallback(
    async (current: string, next: string): Promise<AuthResult> => {
      if (!user) return { ok: false, error: 'error' }
      if (next.length < 8 || next.length > 128) return { ok: false, error: 'password' }
      const ok = await verifyLogin(user.email, current)
      if (!ok) return { ok: false, error: 'invalid' }
      await setPw(user.id, next)
      setUsers(loadUsers())
      return { ok: true }
    },
    [user],
  )

  const deleteAccount = useCallback(() => {
    if (!user || user.role === 'admin') return
    saveUsers(loadUsers().filter((u) => u.id !== user.id))
    for (const k of ['results', 'favs', 'goals', 'lessons', 'badges']) remove(`d:${user.id}:${k}`)
    setUsers(loadUsers())
    setSessionId(null)
  }, [user, setSessionId])

  // ── catalog (built-in + admin edits) ──
  const o: TextOverrides = { ...EMPTY_OV, ...ov }
  const texts = useMemo<TextItem[]>(() => {
    const del = new Set(o.deleted)
    const base = BUILTIN_TEXTS.filter((t) => !del.has(t.id)).map((t) => o.edited[t.id] ?? t)
    return [...base, ...o.added]
  }, [o.deleted, o.edited, o.added])

  const categories = useMemo<Category[]>(() => {
    const hidden = new Set(o.hiddenCategories)
    return [...DEFAULT_CATEGORIES.filter((c) => !hidden.has(c.id)), ...o.categories]
  }, [o.hiddenCategories, o.categories])

  const saveText = useCallback<AppCtx['saveText']>(
    (t) => {
      const content = cleanText(t.content)
      const title = cleanText(t.title).slice(0, 80)
      if (title.length < 2) return { ok: false, error: 'title' }
      if (content.length < 10) return { ok: false, error: 'short' }
      if (content.length > 6000) return { ok: false, error: 'long' }
      if (t.lang !== 'ar' && t.lang !== 'en') return { ok: false, error: 'lang' }
      if (![1, 2, 3, 4].includes(t.difficulty)) return { ok: false, error: 'difficulty' }
      const item: TextItem = { id: t.id ?? 'c-' + uid().slice(0, 8), title, lang: t.lang, category: t.category, difficulty: t.difficulty, content }
      setOv((prev) => {
        const p = { ...EMPTY_OV, ...prev }
        if (BUILTIN_TEXTS.some((b) => b.id === item.id)) return { ...p, edited: { ...p.edited, [item.id]: item } }
        const exists = p.added.some((a) => a.id === item.id)
        return { ...p, added: exists ? p.added.map((a) => (a.id === item.id ? { ...item, custom: true } : a)) : [...p.added, { ...item, custom: true }] }
      })
      return { ok: true }
    },
    [setOv],
  )

  const deleteText = useCallback(
    (id: string) =>
      setOv((prev) => {
        const p = { ...EMPTY_OV, ...prev }
        if (BUILTIN_TEXTS.some((b) => b.id === id)) return { ...p, deleted: [...new Set([...p.deleted, id])] }
        return { ...p, added: p.added.filter((a) => a.id !== id) }
      }),
    [setOv],
  )

  const addCategory = useCallback(
    (ar: string, en: string) => {
      const a = cleanText(ar).slice(0, 60)
      const e = cleanText(en).slice(0, 60)
      if (a.length < 2 || e.length < 2) return false
      setOv((prev) => {
        const p = { ...EMPTY_OV, ...prev }
        return { ...p, categories: [...p.categories, { id: 'c-' + uid().slice(0, 8), ar: a, en: e, custom: true }] }
      })
      return true
    },
    [setOv],
  )

  const deleteCategory = useCallback(
    (id: string) => {
      if (texts.some((t) => t.category === id)) return false // never orphan texts
      setOv((prev) => {
        const p = { ...EMPTY_OV, ...prev }
        if (p.categories.some((c) => c.id === id)) return { ...p, categories: p.categories.filter((c) => c.id !== id) }
        return { ...p, hiddenCategories: [...new Set([...p.hiddenCategories, id])] }
      })
      return true
    },
    [texts, setOv],
  )

  const setDifficulties = useCallback(
    (d: DifficultyMeta[]) => setDiffs(d.map((x) => ({ ...x, targetWpm: clamp(Math.round(x.targetWpm), 5, 250), targetAccuracy: clamp(Math.round(x.targetAccuracy), 50, 100) }))),
    [setDiffs],
  )

  const resetCatalog = useCallback(() => {
    setOv(EMPTY_OV)
    setDiffs(DEFAULT_DIFFICULTIES)
  }, [setOv, setDiffs])

  const catName = useCallback(
    (id: string) => {
      const c = [...DEFAULT_CATEGORIES, ...o.categories].find((x) => x.id === id)
      return c ? (lang === 'ar' ? c.ar : c.en) : id
    },
    [o.categories, lang],
  )
  const diffName = useCallback(
    (level: number) => {
      const d = diffs.find((x) => x.level === level)
      return d ? (lang === 'ar' ? d.ar : d.en) : String(level)
    },
    [diffs, lang],
  )

  const value: AppCtx = {
    settings: s, setSettings, lang, L, user, uid: userId, authReady, register, login, logout, updateName, changePassword,
    deleteAccount, texts, categories, difficulties: diffs, saveText, deleteText, addCategory, deleteCategory, setDifficulties,
    resetCatalog, toasts, toast, dismissToast, catName, diffName,
  }

  return (
    <AppContext.Provider value={value}>
      <UserDataProvider key={userId} uid={userId}>
        {children}
      </UserDataProvider>
    </AppContext.Provider>
  )
}

// ───────────────────────── Per-user data (results, favourites, goals, lessons, badges) ─────────────────────────

interface DataCtx {
  results: TestResult[]
  addResult: (r: TestResult) => string[]
  clearResults: () => void
  favs: string[]
  toggleFav: (id: string) => void
  goals: Goals
  setGoals: (g: Goals) => void
  lessons: Record<string, LessonProgress>
  saveLesson: (id: string, wpm: number, accuracy: number, passed: boolean) => void
  badges: Record<string, number>
  streak: { current: number; longest: number }
  level: UserLevel
  summary: ReturnType<typeof summarize>
  lessonsPassed: number
}

const DataContext = createContext<DataCtx | null>(null)

export function useData(): DataCtx {
  const c = useContext(DataContext)
  if (!c) throw new Error('useData outside provider')
  return c
}

const DEFAULT_GOALS: Goals = { wpm: 30, accuracy: 92, minutesPerDay: 10 }
const MAX_RESULTS = 1500
const KEEP_SAMPLES = 30

function UserDataProvider({ uid: id, children }: { uid: string; children: ReactNode }) {
  const [results, setResults] = useStored<TestResult[]>(`d:${id}:results`, [])
  const [favs, setFavs] = useStored<string[]>(`d:${id}:favs`, [])
  const [goalsRaw, setGoalsRaw] = useStored<Goals>(`d:${id}:goals`, DEFAULT_GOALS)
  const [lessons, setLessons] = useStored<Record<string, LessonProgress>>(`d:${id}:lessons`, {})
  const [badges, setBadges] = useStored<Record<string, number>>(`d:${id}:badges`, {})

  const goals = useMemo<Goals>(() => ({ ...DEFAULT_GOALS, ...goalsRaw }), [goalsRaw])
  const lessonsPassed = useMemo(() => LESSONS.filter((l) => lessons[l.id]?.passed).length, [lessons])

  const addResult = useCallback(
    (r: TestResult): string[] => {
      let next = [...results, r]
      if (next.length > MAX_RESULTS) next = next.slice(next.length - MAX_RESULTS)
      // keep per-second samples only for the most recent runs (LocalStorage quota)
      next = next.map((x, i) => (i < next.length - KEEP_SAMPLES && x.samples.length ? { ...x, samples: [] } : x))
      setResults(next)
      const passedNow = r.lessonId && r.passed && !lessons[r.lessonId]?.passed ? 1 : 0
      const fresh = earnedNow({ results: next, lessonsPassed: lessonsPassed + passedNow }, badges)
      if (fresh.length) {
        const ts = Date.now()
        setBadges((b) => ({ ...b, ...Object.fromEntries(fresh.map((x) => [x, ts])) }))
      }
      return fresh
    },
    [results, setResults, badges, setBadges, lessons, lessonsPassed],
  )

  const saveLesson = useCallback(
    (lid: string, wpm: number, accuracy: number, passed: boolean) => {
      setLessons((prev) => {
        const old = prev[lid]
        return {
          ...prev,
          [lid]: {
            best: Math.max(old?.best ?? 0, wpm),
            accuracy: Math.max(old?.accuracy ?? 0, accuracy),
            passed: Boolean(old?.passed) || passed,
            attempts: (old?.attempts ?? 0) + 1,
            ts: Date.now(),
          },
        }
      })
    },
    [setLessons],
  )

  const toggleFav = useCallback(
    (tid: string) => setFavs((f) => (f.includes(tid) ? f.filter((x) => x !== tid) : [...f, tid])),
    [setFavs],
  )

  const setGoals = useCallback(
    (g: Goals) =>
      setGoalsRaw({
        wpm: clamp(Math.round(g.wpm) || 30, 5, 250),
        accuracy: clamp(Math.round(g.accuracy) || 92, 60, 100),
        minutesPerDay: clamp(Math.round(g.minutesPerDay) || 10, 1, 480),
      }),
    [setGoalsRaw],
  )

  const clearResults = useCallback(() => {
    setResults([])
    setBadges({})
    setLessons({})
  }, [setResults, setBadges, setLessons])

  const streak = useMemo(() => streakOf(results), [results])
  const level = useMemo(() => levelFromResults(results), [results])
  const summary = useMemo(() => summarize(results), [results])

  const value: DataCtx = {
    results, addResult, clearResults, favs, toggleFav, goals, setGoals, lessons, saveLesson, badges, streak, level, summary, lessonsPassed,
  }
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export { BADGES }
