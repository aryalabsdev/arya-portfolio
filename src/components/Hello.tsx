import { useEffect, useState, type CSSProperties } from 'react'
import { playSound } from '../lib/audio'

/** Six languages; Gujarati is intentionally excluded. */
const HELLOS = [
  { language: 'ENGLISH', lang: 'en', text: 'hello' },
  { language: 'HINDI', lang: 'hi', text: 'नमस्ते' },
  { language: 'JAPANESE', lang: 'ja', text: 'こんにちは' },
  { language: 'KOREAN', lang: 'ko', text: '안녕하세요' },
  { language: 'MANDARIN', lang: 'zh', text: '你好' },
  { language: 'FRENCH', lang: 'fr', text: 'bonjour' },
] as const

type Phase = 'enter' | 'hold' | 'exit'

const FIRST = { write: 1750, hold: 420, exit: 260 }
const NEXT = { write: 460, hold: 180, exit: 180 }
const REDUCED_FIRST = { write: 500, hold: 340, exit: 160 }
const REDUCED_NEXT = { write: 260, hold: 150, exit: 120 }

const CURTAIN_MS = 800
const REDUCED_CURTAIN_MS = 420

interface HelloProps {
  /** Fires as the overlay starts lifting, so the site animates underneath. */
  onReveal: () => void
  /** Fires when the overlay has fully left the screen. */
  onDone: () => void
}

/**
 * Apple first-boot hello: a white script word written left to right on black.
 * English is given room to breathe; the remaining five follow one at a time
 * with no overlap. Timers drive the sequence so no word is skipped on a slow
 * machine.
 */
export function Hello({ onReveal, onDone }: HelloProps) {
  const [active, setActive] = useState(-1)
  const [phase, setPhase] = useState<Phase>('enter')
  const [writtenIndex, setWrittenIndex] = useState(-1)
  const [leaving, setLeaving] = useState(false)
  const [reduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  // A short black beat before the first word, like the phone waking up.
  useEffect(() => {
    const timer = window.setTimeout(() => setActive(0), 220)
    return () => window.clearTimeout(timer)
  }, [])

  // Timer fallback: force the word fully written even if the browser's
  // animation clock stalls (slow devices, background tabs, test harnesses).
  useEffect(() => {
    if (active < 0) return
    setWrittenIndex(-1)
    const timing = reduced
      ? active === 0
        ? REDUCED_FIRST
        : REDUCED_NEXT
      : active === 0
        ? FIRST
        : NEXT
    const timer = window.setTimeout(() => setWrittenIndex(active), timing.write)
    return () => window.clearTimeout(timer)
  }, [active, reduced])

  useEffect(() => {
    if (active < 0 || leaving) return

    const timing = reduced
      ? active === 0
        ? REDUCED_FIRST
        : REDUCED_NEXT
      : active === 0
        ? FIRST
        : NEXT

    const delay =
      phase === 'enter' ? timing.write : phase === 'hold' ? timing.hold : timing.exit

    const timer = window.setTimeout(() => {
      if (phase === 'enter') {
        setPhase('hold')
        return
      }
      if (phase === 'hold') {
        setPhase('exit')
        return
      }
      if (active < HELLOS.length - 1) {
        setActive((value) => value + 1)
        setPhase('enter')
      } else {
        setLeaving(true)
      }
    }, delay)

    return () => window.clearTimeout(timer)
  }, [active, phase, leaving, reduced])

  useEffect(() => {
    if (leaving) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLeaving(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [leaving])

  useEffect(() => {
    if (!leaving) return
    onReveal()
    const timer = window.setTimeout(
      onDone,
      reduced ? REDUCED_CURTAIN_MS : CURTAIN_MS,
    )
    return () => window.clearTimeout(timer)
  }, [leaving, onDone, onReveal, reduced])

  const skip = () => {
    playSound('close')
    setLeaving(true)
  }

  const timing = reduced
    ? active === 0
      ? REDUCED_FIRST
      : REDUCED_NEXT
    : active === 0
      ? FIRST
      : NEXT

  const current = HELLOS[Math.max(active, 0)]

  return (
    <section
      className={`hello${leaving ? ' hello--leaving' : ''}${reduced ? ' hello--reduced' : ''}`}
      aria-label="Hello introduction"
    >
      <div className="hello__stage" aria-hidden="true">
        {HELLOS.map((item, index) => {
          const isActive = index === active
          return (
            <span
              className={`hello__word${isActive ? ' is-active' : ''}${
                isActive && writtenIndex === index ? ' is-written' : ''
              }${isActive && phase === 'exit' ? ' is-exiting' : ''}`}
              key={item.language}
              lang={item.lang}
              style={{ '--write': `${timing.write}ms` } as CSSProperties}
            >
              {item.text}
            </span>
          )
        })}
      </div>

      <div className="hello__meta" aria-hidden="true">
        <span>
          {String(Math.max(active + 1, 1)).padStart(2, '0')} / 06
        </span>
        <span>{current.language}</span>
      </div>

      <button className="hello__skip" type="button" onClick={skip}>
        SKIP
      </button>
    </section>
  )
}
