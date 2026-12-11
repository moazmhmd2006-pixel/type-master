import { useCallback, useEffect, useRef, useState } from 'react'
import type { Sample, TestConfig, TestResult } from '../lib/types'
import { useApp, useData } from '../context/AppContext'
import { buildText, type Prepared } from '../lib/generate'
import { normalizeChar } from '../lib/layouts'
import { computeMetrics } from '../lib/typing'
import { uid } from '../lib/storage'
import { beep } from '../lib/sound'
import Keyboard from './Keyboard'
import TextView from './TextView'
import ResultView from './ResultView'
import { Btn, Card, Icon, Tag, fmt } from './ui'

const SENTINEL = '​'

interface Run {
  keystrokes: number
  mistakes: number
  errorChars: Record<string, number>
  start: number
  samples: Sample[]
  lastSecond: number
}

const freshRun = (): Run => ({ keystrokes: 0, mistakes: 0, errorChars: {}, start: 0, samples: [], lastSecond: 0 })

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function Runner({ config, onExit }: { config: TestConfig; onExit: () => void }) {
  const { settings, L, texts, lang: ui, toast } = useApp()
  const data = useData()

  const [item, setItem] = useState<Prepared>(() => buildText(config, texts))
  const text = item.text
  const limit = config.duration

  const [typed, setTyped] = useState('')
  const [phase, setPhase] = useState<'ready' | 'running' | 'done'>('ready')
  const [elapsed, setElapsed] = useState(0)
  const [result, setResult] = useState<TestResult | null>(null)
  const [saved, setSaved] = useState(false)
  const [newBadges, setNewBadges] = useState<string[]>([])
  const [pressed, setPressed] = useState<{ code: string; wrong: boolean } | null>(null)
  const [focused, setFocused] = useState(true)

  const typedRef = useRef('')
  const phaseRef = useRef<'ready' | 'running' | 'done'>('ready')
  const run = useRef<Run>(freshRun())
  const timer = useRef<number | null>(null)
  const ta = useRef<HTMLTextAreaElement>(null)
  const textRef = useRef(text)
  textRef.current = text
  const settingsRef = useRef(settings)
  settingsRef.current = settings

  const stopTimer = () => {
    if (timer.current != null) {
      window.clearInterval(timer.current)
      timer.current = null
    }
  }
  useEffect(() => stopTimer, [])

  const focusInput = useCallback(() => {
    const el = ta.current
    if (!el) return
    el.focus({ preventScroll: true })
    el.value = SENTINEL
    el.setSelectionRange(1, 1)
  }, [])

  useEffect(() => {
    if (phase !== 'done') focusInput()
  }, [phase, item, focusInput])

  const liveMetrics = (t: string, secs: number) =>
    computeMetrics({ target: textRef.current, typed: t, keystrokes: run.current.keystrokes, mistakes: run.current.mistakes, seconds: Math.max(secs, 1) })

  const finish = useCallback(
    (finalTyped: string, elapsedSec: number) => {
      if (phaseRef.current === 'done') return
      phaseRef.current = 'done'
      stopTimer()
      setPhase('done')
      const seconds = limit > 0 ? Math.min(limit, Math.max(elapsedSec, 0.5)) : Math.max(elapsedSec, 0.5)
      const r = run.current
      const m = computeMetrics({ target: textRef.current, typed: finalTyped, keystrokes: r.keystrokes, mistakes: r.mistakes, seconds })
      const metTargets =
        (config.targetWpm == null || m.wpm >= config.targetWpm) && (config.targetAccuracy == null || m.accuracy >= config.targetAccuracy)
      const mode: TestResult['mode'] = config.dailyTask
        ? 'daily'
        : config.lessonId
          ? 'lesson'
          : config.textId || item.textId
            ? 'library'
            : config.mode
      const res: TestResult = {
        id: uid(),
        ts: Date.now(),
        wpm: m.wpm,
        rawWpm: m.rawWpm,
        cpm: m.cpm,
        accuracy: m.accuracy,
        correct: m.correct,
        incorrect: m.incorrect,
        typed: m.typed,
        words: m.words,
        duration: Math.round(seconds * 10) / 10,
        limit,
        lang: item.lang,
        mode,
        textId: item.textId,
        lessonId: config.lessonId,
        dailyTask: config.dailyTask,
        passed: config.lessonId || config.dailyTask ? metTargets : undefined,
        samples: r.samples,
        errorChars: r.errorChars,
      }
      setResult(res)
      if (settingsRef.current.sound) beep('done')
      if (finalTyped.length >= 5 && seconds >= 2) {
        setSaved(true)
        setNewBadges(data.addResult(res))
        if (config.lessonId) data.saveLesson(config.lessonId, m.wpm, m.accuracy, metTargets)
      } else setSaved(false)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config, item, limit, data.addResult, data.saveLesson],
  )

  const tick = useCallback(() => {
    const r = run.current
    const el = (performance.now() - r.start) / 1000
    setElapsed(el)
    const sec = Math.floor(el)
    if (sec > r.lastSecond) {
      r.lastSecond = sec
      const m = liveMetrics(typedRef.current, el)
      r.samples.push({ t: sec, wpm: m.wpm, raw: m.rawWpm, errors: r.mistakes })
    }
    if (limit > 0 && el >= limit) finish(typedRef.current, limit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit, finish])

  const startRun = () => {
    phaseRef.current = 'running'
    setPhase('running')
    run.current.start = performance.now()
    timer.current = window.setInterval(tick, 200)
  }

  const typeChars = (raw: string) => {
    for (const c of raw) {
      if (phaseRef.current === 'done') return
      const ch = normalizeChar(c)
      const cur = typedRef.current
      const tx = textRef.current
      if (cur.length >= tx.length) return
      if (phaseRef.current === 'ready') startRun()
      const r = run.current
      const expected = tx[cur.length]
      r.keystrokes++
      const ok = ch === expected
      if (!ok) {
        r.mistakes++
        r.errorChars[expected] = (r.errorChars[expected] ?? 0) + 1
        setPressed((p) => (p ? { ...p, wrong: true } : p))
        if (settingsRef.current.sound) beep('bad')
        if (settingsRef.current.blockOnError) continue // wrong key never advances the cursor
      } else if (settingsRef.current.sound) beep('ok')
      const next = cur + ch
      typedRef.current = next
      setTyped(next)
      if (next.length === tx.length) {
        finish(next, (performance.now() - r.start) / 1000)
        return
      }
    }
  }

  const backspace = () => {
    if (phaseRef.current !== 'running') return
    const cur = typedRef.current
    if (!cur.length) return
    typedRef.current = cur.slice(0, -1)
    setTyped(typedRef.current)
  }

  const reset = useCallback(
    (newText: boolean) => {
      stopTimer()
      run.current = freshRun()
      typedRef.current = ''
      phaseRef.current = 'ready'
      setTyped('')
      setElapsed(0)
      setPhase('ready')
      setResult(null)
      setNewBadges([])
      setSaved(false)
      setPressed(null)
      if (newText) {
        const next = buildText(config, texts)
        textRef.current = next.text
        setItem(next)
      }
      window.setTimeout(focusInput, 0)
    },
    [config, texts, focusInput],
  )

  // Esc restarts the current run
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phaseRef.current !== 'done') reset(false)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [reset])

  // Native beforeinput: lets us read the real character produced by the active OS layout
  useEffect(() => {
    const el = ta.current
    if (!el) return
    const onBefore = (e: InputEvent) => {
      if (e.isComposing) return
      if (e.inputType === 'insertText' || e.inputType === 'insertReplacementText') {
        e.preventDefault()
        if (e.data) typeChars(e.data)
      } else if (e.inputType === 'deleteContentBackward') {
        e.preventDefault()
        backspace()
      } else if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') e.preventDefault()
    }
    el.addEventListener('beforeinput', onBefore)
    return () => el.removeEventListener('beforeinput', onBefore)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // Fallback for mobile keyboards that insert via composition / non-cancelable events
  const flushValue = () => {
    const el = ta.current
    if (!el) return
    const v = el.value
    if (v.length === 0) backspace()
    else {
      const add = v.split(SENTINEL).join('')
      if (add) typeChars(add)
    }
    el.value = SENTINEL
    el.setSelectionRange(1, 1)
  }

  const clearPress = useRef<number | null>(null)
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      backspace()
    }
    if (e.code && e.code !== 'Unidentified') {
      setPressed({ code: e.code, wrong: false })
      if (clearPress.current) window.clearTimeout(clearPress.current)
      clearPress.current = window.setTimeout(() => setPressed(null), 180)
    }
  }

  const remaining = limit > 0 ? Math.max(0, limit - elapsed) : elapsed
  const live = phase === 'ready' ? null : liveMetrics(typed, elapsed)
  const progress = text.length ? (typed.length / text.length) * 100 : 0
  const nextChar = typed.length < text.length ? text[typed.length] : undefined
  const keyLayout = item.lang

  if (phase === 'done' && result)
    return (
      <ResultView
        result={result}
        config={config}
        newBadges={newBadges}
        saved={saved}
        onRetry={() => reset(false)}
        onNew={() => reset(true)}
        onExit={onExit}
      />
    )

  return (
    <div className="fade-in space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Btn variant="ghost" size="sm" onClick={onExit}>
            <Icon name="arrow" className="rotate-180 rtl:rotate-0" /> {L('رجوع', 'Back')}
          </Btn>
          {item.title && <span className="truncate text-sm font-semibold">{item.title}</span>}
          <Tag tone="accent">{item.lang === 'ar' ? 'العربية' : 'English'}</Tag>
          {limit > 0 && <Tag>{limit >= 60 ? `${limit / 60} ${L('د', 'min')}` : `${limit} ${L('ث', 's')}`}</Tag>}
        </div>
        <Btn variant="ghost" size="sm" onClick={() => reset(false)} title="Esc">
          <Icon name="refresh" /> {L('إعادة', 'Restart')} <kbd className="rounded bg-surface2 px-1.5 text-[0.65rem] text-muted">Esc</kbd>
        </Btn>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
        <Card className="p-3 text-center">
          <div className="text-xs font-medium text-muted">{limit > 0 ? L('الوقت المتبقي', 'Time left') : L('الوقت', 'Time')}</div>
          <div className={`text-3xl font-extrabold tabular-nums ${limit > 0 && remaining <= 5 && phase === 'running' ? 'text-bad' : 'text-accent'}`} aria-live="off">
            {mmss(limit > 0 ? Math.ceil(remaining) : remaining)}
          </div>
        </Card>
        <Card className="p-3 text-center">
          <div className="text-xs font-medium text-muted">WPM</div>
          <div className="text-3xl font-extrabold tabular-nums">{live ? fmt(live.wpm, 0) : '0'}</div>
        </Card>
        <Card className="p-3 text-center">
          <div className="text-xs font-medium text-muted">{L('الدقة', 'Accuracy')}</div>
          <div className="text-3xl font-extrabold tabular-nums">{live && run.current.keystrokes ? fmt(live.accuracy, 0) : '100'}%</div>
        </Card>
        <Card className="p-3 text-center">
          <div className="text-xs font-medium text-muted">{L('التقدم', 'Progress')}</div>
          <div className="text-3xl font-extrabold tabular-nums">{fmt(progress, 0)}%</div>
        </Card>
      </div>

      <Card className="relative cursor-text p-5 pb-12 sm:p-8 sm:pb-12">
        <div onClick={focusInput} className="relative">
          <TextView text={text} typed={typed} lang={item.lang} fontSize={settings.fontSize} blink={settings.caretBlink && phase === 'ready'} />
          {(!focused || phase === 'ready') && (
            <div className="pointer-events-none absolute inset-x-0 -bottom-9 flex justify-center">
              <span className="rounded-full bg-accent px-4 py-1 text-xs font-semibold text-accent-fg shadow">
                {focused ? L('ابدأ الكتابة للبدء…', 'Start typing to begin…') : L('انقر هنا للتركيز', 'Click here to focus')}
              </span>
            </div>
          )}
        </div>
        <textarea
          ref={ta}
          defaultValue={SENTINEL}
          onKeyDown={onKeyDown}
          onKeyUp={() => setPressed(null)}
          onInput={(e) => {
            if (!(e.nativeEvent as InputEvent).isComposing) flushValue()
          }}
          onCompositionEnd={flushValue}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onPaste={(e) => {
            e.preventDefault()
            toast(L('اللصق غير مسموح أثناء الاختبار', 'Pasting is disabled during the test'), 'info')
          }}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label={L('منطقة الكتابة', 'Typing input')}
          className="absolute inset-0 h-full w-full resize-none opacity-0"
          style={{ caretColor: 'transparent', zIndex: -1 }}
          tabIndex={0}
        />
      </Card>

      {settings.showKeyboard && !config.blind ? (
        <Card className="p-3 sm:p-5">
          <Keyboard lang={keyLayout} ui={ui} target={nextChar} pressed={pressed} fingers={settings.fingerGuide} />
        </Card>
      ) : config.blind ? (
        <p className="text-center text-sm text-muted">🙈 {L('وضع الكتابة دون النظر: لوحة المفاتيح مخفية.', 'Blind mode: the keyboard is hidden.')}</p>
      ) : null}

      <p className="text-center text-xs text-muted">
        {item.lang === 'ar'
          ? L('تأكد من تفعيل تخطيط لوحة المفاتيح العربية في جهازك.', 'Make sure your device keyboard layout is set to Arabic.')
          : L('تأكد من تفعيل تخطيط لوحة المفاتيح الإنجليزية في جهازك.', 'Make sure your device keyboard layout is set to English.')}
      </p>
    </div>
  )
}
