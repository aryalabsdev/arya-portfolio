import { useEffect, useRef } from 'react'
import { useSite } from '../content/SiteProvider'
import { playSound } from '../lib/audio'
import { scrollToId } from '../lib/motion'

interface CommandMenuProps {
  open: boolean
  onClose: () => void
  onReplay: () => void
}

const ITEMS = [
  { label: 'INDEX', hint: '00', id: 'top' },
  { label: 'ABOUT', hint: '01', id: 'about' },
  { label: 'STACK', hint: '02 / 03', id: 'stack' },
  { label: 'WORK', hint: '04', id: 'work' },
  { label: 'PHILOSOPHY', hint: '05', id: 'philosophy' },
  { label: 'CONTACT', hint: '06', id: 'contact' },
] as const

/** Full-screen command list. Opens from MENU or Ctrl/⌘ K. */
export function CommandMenu({ open, onClose, onReplay }: CommandMenuProps) {
  const site = useSite()
  const links = [
    { label: 'EMAIL', hint: 'MAILTO', href: `mailto:${site.links.email}` },
    { label: 'GITHUB', hint: 'EXTERNAL', href: site.links.github },
    { label: 'LINKEDIN', hint: 'EXTERNAL', href: site.links.linkedin },
  ]
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    playSound('open')

    const previous = document.activeElement as HTMLElement | null
    const first = panelRef.current?.querySelector<HTMLElement>('[data-menu-item]')
    first?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (!panelRef.current) return
      const nodes = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('a[href], button'),
      )
      if (!nodes.length) return

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const current = nodes.indexOf(document.activeElement as HTMLElement)
        const direction = event.key === 'ArrowDown' ? 1 : -1
        const next = (current + direction + nodes.length) % nodes.length
        nodes[next]?.focus()
        return
      }

      if (event.key !== 'Tab') return
      const firstNode = nodes[0]
      const lastNode = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === firstNode) {
        event.preventDefault()
        lastNode?.focus()
      } else if (!event.shiftKey && document.activeElement === lastNode) {
        event.preventDefault()
        firstNode?.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      previous?.focus()
    }
  }, [open, onClose])

  if (!open) return null

  const close = () => {
    playSound('close')
    onClose()
  }

  const go = (id: string) => {
    close()
    window.setTimeout(() => scrollToId(id), 10)
  }

  return (
    <div
      className="menu"
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-title"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="menu__panel" ref={panelRef}>
        <div className="menu__head">
          <p className="menu__label" id="menu-title">
            COMMAND / 00
          </p>
          <button className="menu__close" type="button" onClick={close}>
            CLOSE <span>[ESC]</span>
          </button>
        </div>

        <nav className="menu__list" aria-label="Command menu">
          {ITEMS.map((item, index) => (
            <a
              className="menu__item"
              key={item.id}
              href={`#${item.id}`}
              data-menu-item
              data-cursor="GO"
              onClick={(event) => {
                event.preventDefault()
                go(item.id)
              }}
            >
              <span className="menu__index">{String(index + 1).padStart(2, '0')}</span>
              <span className="menu__text">{item.label}</span>
              <span className="menu__hint">{item.hint}</span>
              <span className="menu__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}

          {links.map((item, index) => (
            <a
              className="menu__item"
              key={item.label}
              href={item.href}
              data-menu-item
              data-cursor={item.label === 'EMAIL' ? 'EMAIL' : 'VISIT'}
              target={item.href.startsWith('http') ? '_blank' : undefined}
              rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              onClick={close}
            >
              <span className="menu__index">{String(ITEMS.length + index + 1).padStart(2, '0')}</span>
              <span className="menu__text">{item.label}</span>
              <span className="menu__hint">{item.hint}</span>
              <span className="menu__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </nav>

        <div className="menu__foot">
          <button
            className="menu__replay"
            type="button"
            data-menu-item
            data-cursor="REPLAY"
            onClick={() => {
              close()
              onReplay()
            }}
          >
            REPLAY INTRO <span aria-hidden="true">↺</span>
          </button>
          <span>{site.name.toUpperCase()} / 2026</span>
        </div>
      </div>
    </div>
  )
}
