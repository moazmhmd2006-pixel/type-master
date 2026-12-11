import { memo, useMemo } from 'react'
import type { Lang } from '../lib/types'
import { BUMP_CODES, FINGER_NAME, FINGER_OF, HOME_CODES, ROWS, keyLookup, type FingerId } from '../lib/layouts'

interface Props {
  lang: Lang // keyboard layout shown
  ui: Lang
  target?: string // next expected character
  pressed?: { code: string; wrong: boolean } | null
  fingers: boolean
}

const LEGEND: FingerId[] = ['lp', 'lr', 'lm', 'li', 'th', 'ri', 'rm', 'rr', 'rp']

function KeyboardImpl({ lang, ui, target, pressed, fingers }: Props) {
  const hit = useMemo(() => (target ? keyLookup(lang).get(target) : undefined), [lang, target])
  const shiftCode = hit?.shift ? (FINGER_OF[hit.code]?.startsWith('r') ? 'ShiftLeft' : 'ShiftRight') : null
  const finger = hit ? FINGER_OF[hit.code] : undefined

  return (
    <div className="select-none" dir="ltr" style={{ ['--kh' as string]: 'clamp(1.9rem, 5.2vw, 2.6rem)' }}>
      <div className="mx-auto flex max-w-3xl flex-col gap-1 sm:gap-1.5" aria-hidden="true">
        {ROWS.map((row, ri) => (
          <div key={ri} className="flex gap-1 sm:gap-1.5" style={ri === 4 ? { paddingInline: '18%' } : undefined}>
            {row.map((k) => {
              const f = FINGER_OF[k.code]
              const isTarget = hit?.code === k.code || shiftCode === k.code
              const isPressed = pressed?.code === k.code
              const pair = k[lang]
              const main = k.label ?? pair?.[0] ?? ''
              const alt = !k.label && pair && pair[1] !== pair[0] && pair[1] !== pair[0].toUpperCase() ? pair[1] : null
              const sub = lang === 'ar' && !k.label && k.en && /^Key/.test(k.code) ? k.en[0] : null
              const cls = [
                'kb-key',
                fingers && f ? `guide f-${f}` : '',
                isTarget ? 'target' : '',
                isPressed ? `pressed ${pressed?.wrong ? 'wrong' : ''}` : '',
                HOME_CODES.has(k.code) ? 'home' : '',
                BUMP_CODES.has(k.code) ? 'bump' : '',
              ].join(' ')
              return (
                <div key={k.code} className={cls} style={{ flex: k.w ?? 1 }}>
                  <div className="relative flex h-full w-full items-center justify-center">
                    {alt && <span className="absolute start-1 top-0.5 text-[0.55rem] leading-none opacity-60">{alt}</span>}
                    {sub && <span className="absolute end-1 bottom-0.5 text-[0.5rem] leading-none uppercase opacity-45">{sub}</span>}
                    <span className={`${lang === 'ar' && !k.label ? 'text-sm sm:text-base' : 'text-[0.7rem] sm:text-sm'} font-medium`}>{main}</span>
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
      {fingers && (
        <div className="mx-auto mt-3 flex max-w-3xl flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[0.7rem] text-muted" dir={ui === 'ar' ? 'rtl' : 'ltr'}>
          {finger && (
            <span className="rounded-md bg-accent-soft px-2 py-0.5 font-semibold text-accent">
              {ui === 'ar' ? 'استخدم: ' : 'Use: '}
              {FINGER_NAME[finger][ui]}
              {hit?.shift ? (ui === 'ar' ? ' + Shift' : ' + Shift') : ''}
            </span>
          )}
          {LEGEND.map((f) => (
            <span key={f} className="inline-flex items-center gap-1">
              <i className={`f-${f} inline-block h-2.5 w-2.5 rounded-sm`} style={{ background: 'var(--fc)' }} />
              {FINGER_NAME[f][ui]}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default memo(KeyboardImpl)
