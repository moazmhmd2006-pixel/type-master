import type { Lang } from './types'

export type FingerId = 'lp' | 'lr' | 'lm' | 'li' | 'th' | 'ri' | 'rm' | 'rr' | 'rp'

export interface KeyDef {
  code: string
  w?: number // relative width
  label?: string // fixed label (for control keys)
  en?: [string, string]
  ar?: [string, string]
}

const k = (code: string, en: [string, string], ar: [string, string], w?: number): KeyDef => ({ code, en, ar, w })
const ctrl = (code: string, label: string, w: number): KeyDef => ({ code, label, w })

const digits = (): KeyDef[] => [
  k('Digit1', ['1', '!'], ['1', '!']),
  k('Digit2', ['2', '@'], ['2', '@']),
  k('Digit3', ['3', '#'], ['3', '#']),
  k('Digit4', ['4', '$'], ['4', '$']),
  k('Digit5', ['5', '%'], ['5', '%']),
  k('Digit6', ['6', '^'], ['6', '^']),
  k('Digit7', ['7', '&'], ['7', '&']),
  k('Digit8', ['8', '*'], ['8', '*']),
  k('Digit9', ['9', '('], ['9', '(']),
  k('Digit0', ['0', ')'], ['0', ')']),
]

export const ROWS: KeyDef[][] = [
  [
    k('Backquote', ['`', '~'], ['ذ', 'ّ']),
    ...digits(),
    k('Minus', ['-', '_'], ['-', '_']),
    k('Equal', ['=', '+'], ['=', '+']),
    ctrl('Backspace', '⌫', 2),
  ],
  [
    ctrl('Tab', 'Tab', 1.5),
    k('KeyQ', ['q', 'Q'], ['ض', 'َ']),
    k('KeyW', ['w', 'W'], ['ص', 'ً']),
    k('KeyE', ['e', 'E'], ['ث', 'ُ']),
    k('KeyR', ['r', 'R'], ['ق', 'ٌ']),
    k('KeyT', ['t', 'T'], ['ف', 'لإ']),
    k('KeyY', ['y', 'Y'], ['غ', 'إ']),
    k('KeyU', ['u', 'U'], ['ع', '‘']),
    k('KeyI', ['i', 'I'], ['ه', '÷']),
    k('KeyO', ['o', 'O'], ['خ', '×']),
    k('KeyP', ['p', 'P'], ['ح', '؛']),
    k('BracketLeft', ['[', '{'], ['ج', '<']),
    k('BracketRight', [']', '}'], ['د', '>']),
    k('Backslash', ['\\', '|'], ['\\', '|'], 1.5),
  ],
  [
    ctrl('CapsLock', 'Caps', 1.8),
    k('KeyA', ['a', 'A'], ['ش', 'ِ']),
    k('KeyS', ['s', 'S'], ['س', 'ٍ']),
    k('KeyD', ['d', 'D'], ['ي', ']']),
    k('KeyF', ['f', 'F'], ['ب', '[']),
    k('KeyG', ['g', 'G'], ['ل', 'لأ']),
    k('KeyH', ['h', 'H'], ['ا', 'أ']),
    k('KeyJ', ['j', 'J'], ['ت', 'ـ']),
    k('KeyK', ['k', 'K'], ['ن', '،']),
    k('KeyL', ['l', 'L'], ['م', '/']),
    k('Semicolon', [';', ':'], ['ك', ':']),
    k('Quote', ["'", '"'], ['ط', '"']),
    ctrl('Enter', '↵', 2.2),
  ],
  [
    ctrl('ShiftLeft', 'Shift', 2.3),
    k('KeyZ', ['z', 'Z'], ['ئ', '~']),
    k('KeyX', ['x', 'X'], ['ء', 'ْ']),
    k('KeyC', ['c', 'C'], ['ؤ', '}']),
    k('KeyV', ['v', 'V'], ['ر', '{']),
    k('KeyB', ['b', 'B'], ['لا', 'لآ']),
    k('KeyN', ['n', 'N'], ['ى', 'آ']),
    k('KeyM', ['m', 'M'], ['ة', '’']),
    k('Comma', [',', '<'], ['و', ',']),
    k('Period', ['.', '>'], ['ز', '.']),
    k('Slash', ['/', '?'], ['ظ', '؟']),
    ctrl('ShiftRight', 'Shift', 2.7),
  ],
  [ctrl('Space', '', 7)],
]

export const FINGER_OF: Record<string, FingerId> = {
  Backquote: 'lp', Digit1: 'lp', KeyQ: 'lp', KeyA: 'lp', KeyZ: 'lp', Tab: 'lp', CapsLock: 'lp', ShiftLeft: 'lp',
  Digit2: 'lr', KeyW: 'lr', KeyS: 'lr', KeyX: 'lr',
  Digit3: 'lm', KeyE: 'lm', KeyD: 'lm', KeyC: 'lm',
  Digit4: 'li', Digit5: 'li', KeyR: 'li', KeyT: 'li', KeyF: 'li', KeyG: 'li', KeyV: 'li', KeyB: 'li',
  Space: 'th',
  Digit6: 'ri', Digit7: 'ri', KeyY: 'ri', KeyU: 'ri', KeyH: 'ri', KeyJ: 'ri', KeyN: 'ri', KeyM: 'ri',
  Digit8: 'rm', KeyI: 'rm', KeyK: 'rm', Comma: 'rm',
  Digit9: 'rr', KeyO: 'rr', KeyL: 'rr', Period: 'rr',
  Digit0: 'rp', Minus: 'rp', Equal: 'rp', KeyP: 'rp', BracketLeft: 'rp', BracketRight: 'rp', Backslash: 'rp',
  Semicolon: 'rp', Quote: 'rp', Slash: 'rp', Enter: 'rp', Backspace: 'rp', ShiftRight: 'rp',
}

export const FINGER_NAME: Record<FingerId, { ar: string; en: string }> = {
  lp: { ar: 'خنصر اليسار', en: 'Left pinky' },
  lr: { ar: 'بنصر اليسار', en: 'Left ring' },
  lm: { ar: 'وسطى اليسار', en: 'Left middle' },
  li: { ar: 'سبابة اليسار', en: 'Left index' },
  th: { ar: 'الإبهام', en: 'Thumb' },
  ri: { ar: 'سبابة اليمين', en: 'Right index' },
  rm: { ar: 'وسطى اليمين', en: 'Right middle' },
  rr: { ar: 'بنصر اليمين', en: 'Right ring' },
  rp: { ar: 'خنصر اليمين', en: 'Right pinky' },
}

export const HOME_CODES = new Set([
  'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon',
])
export const BUMP_CODES = new Set(['KeyF', 'KeyJ'])

export const ROW_CODES = {
  home: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
  top: ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'],
  bottom: ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period'],
}

export interface KeyHit {
  code: string
  shift: boolean
}

const lookupCache: Partial<Record<Lang, Map<string, KeyHit>>> = {}

/** char → physical key (+shift) for the given layout. */
export function keyLookup(lang: Lang): Map<string, KeyHit> {
  const cached = lookupCache[lang]
  if (cached) return cached
  const map = new Map<string, KeyHit>()
  for (const row of ROWS) {
    for (const key of row) {
      const pair = key[lang]
      if (!pair) continue
      if (!map.has(pair[0])) map.set(pair[0], { code: key.code, shift: false })
      if (!map.has(pair[1])) map.set(pair[1], { code: key.code, shift: true })
    }
  }
  map.set(' ', { code: 'Space', shift: false })
  lookupCache[lang] = map
  return map
}

/** Letters usable for drills (single characters only, no diacritics). */
export function charsOfCodes(lang: Lang, codes: string[]): string[] {
  const out: string[] = []
  for (const row of ROWS)
    for (const key of row) {
      if (!codes.includes(key.code)) continue
      const c = key[lang]?.[0]
      if (c && c.length === 1) out.push(c)
    }
  return out
}

/** Normalise digit variants so Arabic-Indic digits typed on an Arabic keyboard match ASCII targets. */
const AR_INDIC = '٠١٢٣٤٥٦٧٨٩'
const FA_INDIC = '۰۱۲۳۴۵۶۷۸۹'
export function normalizeChar(c: string): string {
  const a = AR_INDIC.indexOf(c)
  if (a >= 0) return String(a)
  const f = FA_INDIC.indexOf(c)
  if (f >= 0) return String(f)
  return c
}
