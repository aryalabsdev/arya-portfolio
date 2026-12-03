import { useEffect, useState } from 'react'
import { useSite } from '../content/SiteProvider'
import { isMuted, playSound, setMuted as setAudioMuted } from '../lib/audio'
import { scrollToId } from '../lib/motion'

const NAV = [
  { label: 'INDEX', id: 'top' },
  { label: 'ABOUT', id: 'about' },
  { label: 'STACK', id: 'stack' },
  { label: 'WORK', id: 'work' },
  { label: 'PHILOSOPHY', id: 'philosophy' },
  { label: 'CONTACT', id: 'contact' },
] as const

function istTime(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(date)
}

interface HudProps {
  onOpenMenu: () => void
}

/** Fixed technical frame: navigation, live clock, scroll progress, sound. */
export function Hud({ onOpenMenu }: HudProps) {
  const site = useSite()
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState('top')
  const [now, setNow] = useState(() => new Date())
  const [muted, setMutedState] = useState(isMuted)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const measure = () => {
      const line = window.innerHeight * 0.38
      let current = 'top'
      for (const { id } of NAV) {
        const section = document.getElementById(id)
        if (!section) continue
        if (section.getBoundingClientRect().top <= line) current = id
      }
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      ) {
        current = 'contact'
      }
      setActive(current)
    }
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  const go = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    scrollToId(id)
  }

  const toggleSound = () => {
    const next = !muted
    setMutedState(next)
    setAudioMuted(next)
    if (!next) playSound('tick')
  }

  return (
    <header className={`hud${scrolled ? ' is-scrolled' : ''}`}>
      <div className="hud__frame" aria-hidden="true">
        {Array.from({ length: 4 }, (_, position) => (
          <span
            className="hud__grid-v"
            key={`v-${position}`}
            style={{ left: `${(position + 1) * 20}%` }}
          />
        ))}
        {Array.from({ length: 3 }, (_, position) => (
          <span
            className="hud__grid-h"
            key={`h-${position}`}
            style={{ top: `${(position + 1) * 25}%` }}
          />
        ))}
        <span className="hud__corner hud__corner--tl" />
        <span className="hud__corner hud__corner--tr" />
        <span className="hud__corner hud__corner--bl" />
        <span className="hud__corner hud__corner--br" />
      </div>

      <div className="hud__bar hud__bar--top">
        <a
          className="hud__brand"
          href="#top"
          onClick={(event) => go(event, 'top')}
          data-cursor="GO"
        >
          <span className="hud__mark">{site.shortName || 'AP'}</span>
          <span className="hud__name">{site.name.toUpperCase()}</span>
        </a>

        <nav className="hud__nav" aria-label="Primary navigation">
          {NAV.map((item) => (
            <a
              key={item.id}
              className={`hud__link${active === item.id ? ' is-active' : ''}`}
              href={`#${item.id}`}
              aria-current={active === item.id ? 'location' : undefined}
              onClick={(event) => go(event, item.id)}
              data-cursor="GO"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hud__tools">
          <button
            className="hud__tool"
            type="button"
            onClick={toggleSound}
            aria-pressed={!muted}
            data-cursor="TOGGLE"
          >
            SOUND {muted ? 'OFF' : 'ON'}
          </button>
          <button
            className="hud__tool hud__tool--menu"
            type="button"
            onClick={onOpenMenu}
            aria-haspopup="dialog"
            data-cursor="OPEN"
          >
            MENU <span aria-hidden="true">＋</span>
          </button>
        </div>
      </div>

      <div className="hud__bar hud__bar--bottom" aria-hidden="true">
        <span className="hud__readout">SCROLL {String(progress).padStart(3, '0')}%</span>
        <span className="hud__progress">
          <i style={{ transform: `scaleX(${progress / 100})` }} />
        </span>
        <span className="hud__readout hud__readout--right">IST {istTime(now)}</span>
      </div>

      <span className="hud__side hud__side--left" aria-hidden="true">
        SESSION 0X7F3A-BD
      </span>
      <span className="hud__side hud__side--right" aria-hidden="true">
        MONOCHROME / 2026
      </span>
    </header>
  )
}
