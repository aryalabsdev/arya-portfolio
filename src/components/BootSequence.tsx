import { useCallback, useEffect, useRef, useState } from 'react'
import { useProjects, useSite } from '../content/SiteProvider'
import {
  isMuted,
  playSound,
  setMuted as setAudioMuted,
  unlockAudio,
} from '../lib/audio'

const SESSION = '0X7F3A-BD'

function dateStamp(date: Date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(date)
    .replaceAll('-', '.')
}

function timeStamp(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(date)
}

interface BootSequenceProps {
  onEnter: () => void
}

/**
 * Black terminal boot screen: live clock, boot log, and the name typed out
 * with synthesized key clicks. The first click is required by browser audio
 * rules, so the screen is deliberately a single large start button.
 */
export function BootSequence({ onEnter }: BootSequenceProps) {
  const site = useSite()
  const projects = useProjects()
  const name = site.name || 'Arya Parekh'
  const log: Array<[string, string]> = [
    ['IDENTITY', name.toUpperCase()],
    ['ROLE', 'INDEPENDENT DEVELOPER'],
    ['ARCHIVE', `${String(projects.length).padStart(2, '0')} PROJECTS`],
    ['LOCATION', (site.about.profile.from || 'GUJARAT, INDIA').toUpperCase()],
    ['SOUND', 'SYNTHESIZED'],
  ]
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [logCount, setLogCount] = useState(0)
  const [ready, setReady] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const [muted, setMutedState] = useState(isMuted)
  const [reduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const startedRef = useRef(false)
  const leavingRef = useRef(false)
  const enterRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 100)
    return () => window.clearInterval(timer)
  }, [])

  const start = useCallback(() => {
    if (startedRef.current) return
    startedRef.current = true
    unlockAudio()
    playSound('enter')
    setStarted(true)

    if (reduced) {
      setIndex(name.length)
      setLogCount(log.length)
      setReady(true)
    } else {
      setIndex(1)
    }
  }, [reduced, name.length, log.length])

  const finish = useCallback(() => {
    if (leavingRef.current) return
    leavingRef.current = true
    playSound('enter')
    onEnter()
  }, [onEnter])

  const skip = useCallback(() => {
    if (!startedRef.current) {
      start()
      return
    }
    setIndex(name.length)
    setLogCount(log.length)
    setReady(true)
  }, [start, name.length, log.length])

  // A single skip control: before boot starts it goes straight to the hello
  // sequence; mid-boot it completes the typing and reveals ENTER.
  const skipIntro = useCallback(() => {
    unlockAudio()
    if (!startedRef.current) {
      finish()
      return
    }
    skip()
  }, [finish, skip])

  // Type one character at a time with a slightly uneven, human rhythm.
  useEffect(() => {
    if (!started || reduced || index >= name.length) return
    const timer = window.setTimeout(() => {
      setIndex((value) => Math.min(name.length, value + 1))
      playSound('key')
    }, 95 + Math.random() * 65)
    return () => window.clearTimeout(timer)
  }, [started, reduced, index, name.length])

  // Then reveal the boot log, line by line.
  useEffect(() => {
    if (!started || reduced || index < name.length || logCount >= log.length) return
    const timer = window.setTimeout(() => {
      setLogCount((value) => value + 1)
      playSound('tick')
    }, 190)
    return () => window.clearTimeout(timer)
  }, [started, reduced, index, logCount, name.length, log.length])

  useEffect(() => {
    if (!started || ready || logCount < log.length) return
    const timer = window.setTimeout(() => setReady(true), 280)
    return () => window.clearTimeout(timer)
  }, [started, ready, logCount, log.length])

  useEffect(() => {
    if (!ready) return
    const timer = window.setTimeout(() => enterRef.current?.focus(), 80)
    return () => window.clearTimeout(timer)
  }, [ready])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (!startedRef.current) {
          start()
        } else if (!ready) {
          skip()
        }
        return
      }
      if (event.key === 'Enter' && ready) {
        event.preventDefault()
        finish()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ready, start, skip, finish])

  const toggleSound = () => {
    const next = !muted
    setMutedState(next)
    setAudioMuted(next)
    if (!next) playSound('tick')
  }

  const typed = name.slice(0, index)
  const progress = ready
    ? 100
    : Math.round((index / name.length) * 55 + (logCount / log.length) * 45)

  return (
    <section
      className={`boot${reduced ? ' boot--reduced' : ''}`}
      aria-label="Boot sequence"
    >
      <div className="boot__grid" aria-hidden="true">
        {Array.from({ length: 5 }, (_, position) => (
          <span className="boot__grid-v" key={`v-${position}`} style={{ left: `${(position + 1) * 16.66}%` }} />
        ))}
        {Array.from({ length: 3 }, (_, position) => (
          <span className="boot__grid-h" key={`h-${position}`} style={{ top: `${(position + 1) * 25}%` }} />
        ))}
      </div>

      <div className="boot__corners" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <header className="boot__top">
        <p className="boot__stamp">
          TIME ON REALITY
          <span>{dateStamp(now)}</span>
        </p>
        <p className="boot__stamp boot__stamp--center">SESSION {SESSION}</p>
        <p className="boot__stamp boot__stamp--right">
          {timeStamp(now)}.{String(now.getMilliseconds()).padStart(3, '0')}
          <span>UTC+05:30</span>
        </p>
      </header>

      <div className="boot__center">
        <p className="boot__kicker">[ SYSTEM / WELCOME ]</p>

        <h1 className="boot__name" aria-label={name}>
          <span aria-hidden="true">{typed}</span>
          <span className="boot__caret" aria-hidden="true" />
        </h1>

        <p className="boot__role">{site.hero.eyebrow.toUpperCase()}</p>

        <div className="boot__action">
          {ready ? (
            <button className="boot__enter" type="button" ref={enterRef} onClick={finish}>
              <span>ENTER</span>
              <span className="boot__enter-arrow" aria-hidden="true">
                →
              </span>
            </button>
          ) : (
            <span className="boot__hint">
              {started ? (
                <>
                  INITIALIZING<span className="boot__dots" aria-hidden="true">…</span>
                </>
              ) : (
                '[ CLICK TO BOOT ]'
              )}
            </span>
          )}
        </div>
      </div>

      <div className="boot__bottom">
        <div className="boot__log" aria-hidden="true">
          <p className="boot__log-line boot__log-cmd">&gt; BOOT --EXPERIENCE</p>
          {log.slice(0, logCount).map(([label, value]) => (
            <p className="boot__log-line" key={label}>
              <span>[ OK ]</span> {label} <i>/</i> {value}
            </p>
          ))}
          <div className="boot__meter">
            <span style={{ width: `${progress}%` }} />
          </div>
          <p className="boot__log-line boot__log-status">
            [{String(progress).padStart(3, '0')}%]{' '}
            {ready ? 'READY — PRESS ENTER' : started ? 'LOADING' : 'STANDBY'}
          </p>
        </div>

        <div className="boot__tools">
          <button className="boot__tool" type="button" onClick={toggleSound}>
            SOUND {muted ? 'OFF' : 'ON'}
          </button>
          <button className="boot__tool" type="button" onClick={skipIntro}>
            SKIP
          </button>
        </div>
      </div>

      {!started ? (
        <button
          className="boot__hit"
          type="button"
          aria-label="Start the boot sequence"
          onClick={start}
        />
      ) : null}

      <p className="sr-only" aria-live="polite">
        {ready
          ? 'System ready. Press Enter to continue.'
          : started
            ? 'Booting.'
            : 'Ready to boot. Activate the start button to begin.'}
      </p>
    </section>
  )
}
