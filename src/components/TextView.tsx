import { memo, useEffect, useMemo, useRef } from 'react'
import type { Lang } from '../lib/types'

interface WordProps {
  word: string
  typed: string // the slice of typed text that falls inside this word
  cur: number // index of the cursor inside this word, or -1
  blink: boolean
}

const Word = memo(function Word({ word, typed, cur, blink }: WordProps) {
  const out = []
  for (let i = 0; i < word.length; i++) {
    let cls = 'ch'
    if (i < typed.length) cls += typed[i] === word[i] ? ' ok' : ' bad'
    else if (i === cur) cls += blink ? ' cur blink' : ' cur'
    out.push(
      <span key={i} className={cls}>
        {word[i]}
      </span>,
    )
  }
  return <span className="inline-block whitespace-pre">{out}</span>
})

interface Props {
  text: string
  typed: string
  lang: Lang
  fontSize: number
  blink: boolean
  lines?: number
}

export default function TextView({ text, typed, lang, fontSize, blink, lines = 3 }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const words = useMemo(() => {
    const parts = text.match(/\S+\s*|\s+/g) ?? []
    let start = 0
    return parts.map((w) => {
      const item = { w, start }
      start += w.length
      return item
    })
  }, [text])

  const cursor = typed.length

  useEffect(() => {
    const el = box.current
    if (!el) return
    const c = el.querySelector<HTMLElement>('.cur')
    if (!c) return
    const lh = fontSize * 2.1
    const top = c.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop
    el.scrollTop = Math.max(0, Math.round(top / lh - 1) * lh)
  }, [cursor, fontSize, text])

  return (
    <div
      ref={box}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      lang={lang}
      className="typing-text relative overflow-hidden text-start"
      style={{ fontSize, height: fontSize * 2.1 * lines + 4 }}
      aria-label={text}
    >
      {words.map(({ w, start }) => {
        const rel = cursor - start
        return (
          <Word
            key={start}
            word={w}
            typed={typed.slice(start, start + w.length)}
            cur={rel >= 0 && rel < w.length ? rel : -1}
            blink={blink}
          />
        )
      })}
    </div>
  )
}
