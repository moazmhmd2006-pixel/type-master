import type { Lang, TestConfig, TextItem } from './types'
import { AR_WORDS, EN_WORDS, PUNCT_AR, PUNCT_EN, SYMBOLS_EN, SYMBOLS_SAFE } from '../data/words'
import { charsOfCodes } from './layouts'

const rnd = (n: number) => Math.floor(Math.random() * n)
const pick = <T,>(a: T[]): T => a[rnd(a.length)]

export function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = rnd(i + 1)
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

/** Strip control / invisible / bidi characters, collapse whitespace. Used for all user-supplied text. */
export function cleanText(s: string): string {
  return s
    .replace(/[\u0000-\u001f\u007f-\u009f ​-‏‪-‮⁦-⁩﻿]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function charsNeeded(duration: number): number {
  if (duration <= 0) return 0
  // enough for ~160 WPM, capped so the page stays light
  return Math.min(4000, Math.max(300, Math.round((duration / 60) * 160 * 5)))
}

function trimTo(text: string, max: number): string {
  if (text.length <= max) return text.trim()
  const cut = text.slice(0, max)
  const i = cut.lastIndexOf(' ')
  return (i > max * 0.6 ? cut.slice(0, i) : cut).trim()
}

function fill(next: () => string, need: number, minTokens: number): string {
  const parts: string[] = []
  let len = 0
  while (len < need || parts.length < minTokens) {
    const t = next()
    parts.push(t)
    len += t.length + 1
  }
  return parts.join(' ')
}

const wordsOf = (lang: Lang) => (lang === 'ar' ? AR_WORDS : EN_WORDS)

function wordsText(lang: Lang, need: number): string {
  const pool = wordsOf(lang)
  let last = ''
  return fill(
    () => {
      let w = pick(pool)
      if (w === last) w = pick(pool)
      last = w
      return w
    },
    need,
    40,
  )
}

function numbersText(need: number): string {
  return fill(() => {
    const len = 2 + rnd(5)
    let s = ''
    for (let i = 0; i < len; i++) s += String(rnd(10))
    return s
  }, need, 30)
}

function punctuationText(lang: Lang, need: number): string {
  const pool = wordsOf(lang)
  const punct = lang === 'ar' ? PUNCT_AR : PUNCT_EN
  return fill(
    () => {
      const w = pick(pool)
      return Math.random() < 0.45 ? w + pick(punct) : w
    },
    need,
    30,
  )
}

function symbolsText(lang: Lang, need: number): string {
  const pool = wordsOf(lang)
  const syms = lang === 'en' ? SYMBOLS_EN : SYMBOLS_SAFE
  return fill(
    () => {
      const r = Math.random()
      if (r < 0.35) {
        let s = ''
        const n = 2 + rnd(3)
        for (let i = 0; i < n; i++) s += pick(syms)
        return s
      }
      if (r < 0.65) return pick(pool) + pick(syms)
      if (r < 0.85) return String(rnd(1000)) + pick(syms)
      return pick(syms) + pick(pool)
    },
    need,
    30,
  )
}

function libraryPool(texts: TextItem[], lang: Lang, filter?: (t: TextItem) => boolean): TextItem[] {
  return texts.filter((t) => t.lang === lang && t.category !== 'programming' && (!filter || filter(t)))
}

function sentencesText(texts: TextItem[], lang: Lang, need: number): string {
  const sentences: string[] = []
  for (const t of libraryPool(texts, lang))
    for (const s of t.content.split(/(?<=[.!?؟])\s+/)) {
      const c = s.trim()
      if (c.length >= 20 && c.length <= 150) sentences.push(c)
    }
  if (!sentences.length) return wordsText(lang, need)
  const order = shuffle(sentences)
  let i = 0
  return fill(() => order[i++ % order.length], need, 3)
}

function paragraphsText(texts: TextItem[], lang: Lang, need: number): string {
  const paras = libraryPool(texts, lang, (t) => t.content.length >= 200)
  if (!paras.length) return wordsText(lang, need)
  const order = shuffle(paras)
  let i = 0
  return fill(() => order[i++ % order.length].content, need, 1)
}

function drillLetters(lang: Lang, keys: string[], count: number): string {
  const chars = charsOfCodes(lang, keys)
  if (chars.length < 2) return wordsText(lang, 200)
  const words: string[] = []
  for (let i = 0; i < count; i++) {
    const len = 2 + rnd(4)
    let w = ''
    for (let j = 0; j < len; j++) {
      let c = pick(chars)
      if (w.length >= 2 && w[w.length - 1] === c && w[w.length - 2] === c) c = pick(chars)
      w += c
    }
    words.push(w)
  }
  return words.join(' ')
}

function drillWords(lang: Lang, maxLen: number, count: number): string {
  const pool = wordsOf(lang).filter((w) => w.length <= maxLen && w.length >= 2)
  const src = pool.length > 10 ? pool : wordsOf(lang)
  const out: string[] = []
  for (let i = 0; i < count; i++) out.push(pick(src))
  return out.join(' ')
}

export interface Prepared {
  text: string
  title: string
  lang: Lang
  textId?: string
}

export function buildText(cfg: TestConfig, texts: TextItem[]): Prepared {
  const lang = cfg.lang
  const need = charsNeeded(cfg.duration)

  if (cfg.customText) {
    const t = trimTo(cleanText(cfg.customText), 6000)
    return { text: t, title: cfg.title ?? 'Custom text', lang }
  }

  if (cfg.textId) {
    const it = texts.find((t) => t.id === cfg.textId)
    if (it) {
      let text = cleanText(it.content)
      // timed run on a short text: repeat it so the clock, not the text, ends the test
      if (need && text.length < need) {
        const base = text
        while (text.length < need) text += ' ' + base
        text = trimTo(text, 6000)
      }
      return { text, title: it.title, lang: it.lang, textId: it.id }
    }
  }

  if (cfg.pool) {
    const { cats, diffs } = cfg.pool
    let cands = texts.filter((t) => t.lang === lang && cats.includes(t.category) && diffs.includes(t.difficulty))
    if (!cands.length) cands = texts.filter((t) => t.lang === lang && cats.includes(t.category))
    if (!cands.length) cands = texts.filter((t) => t.lang === lang)
    const it = pick(cands)
    if (it) {
      let text = cleanText(it.content)
      if (need && text.length < need) {
        const base = text
        while (text.length < need) text += ' ' + base
        text = trimTo(text, 6000)
      }
      return { text, title: it.title, lang: it.lang, textId: it.id }
    }
  }

  if (cfg.drill) {
    const d = cfg.drill
    const text =
      d.kind === 'letters'
        ? drillLetters(lang, d.keys ?? [], d.count ?? 36)
        : drillWords(lang, d.maxLen ?? 5, d.count ?? 40)
    return { text, title: cfg.title ?? 'Drill', lang }
  }

  let text: string
  switch (cfg.mode) {
    case 'sentences':
      text = sentencesText(texts, lang, need || 380)
      break
    case 'paragraphs':
      text = paragraphsText(texts, lang, need || 600)
      break
    case 'numbers':
      text = numbersText(need || 150)
      break
    case 'punctuation':
      text = punctuationText(lang, need || 300)
      break
    case 'symbols':
      text = symbolsText(lang, need || 250)
      break
    default:
      text = wordsText(lang, need || 250)
  }
  if (need) text = trimTo(text, need + 60)
  return { text: cleanText(text), title: cfg.title ?? '', lang }
}
