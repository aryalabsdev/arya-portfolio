import { useEffect, useRef, useState } from 'react'
import { useProjects, useSite } from '../content/SiteProvider'
import type { Project } from '../content/projects'
import { SectionHead } from './SectionHead'

interface WorkProps {
  onSelect: (project: Project) => void
}

export function Work({ onSelect }: WorkProps) {
  const site = useSite()
  const projects = useProjects()
  const [hover, setHover] = useState<Project | null>(null)
  const [fine, setFine] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })
  const initialized = useRef(false)

  useEffect(() => {
    const pointer = window.matchMedia('(pointer: fine)')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setFine(pointer.matches && !motion.matches)
    update()
    pointer.addEventListener('change', update)
    motion.addEventListener('change', update)
    return () => {
      pointer.removeEventListener('change', update)
      motion.removeEventListener('change', update)
    }
  }, [])

  // A hovering preview belongs to the row under the pointer, not to the
  // scroll position; clear it as soon as the page moves.
  useEffect(() => {
    const hide = () => setHover(null)
    window.addEventListener('scroll', hide, { passive: true })
    window.addEventListener('blur', hide)
    return () => {
      window.removeEventListener('scroll', hide)
      window.removeEventListener('blur', hide)
    }
  }, [])

  useEffect(() => {
    if (!fine) return
    let frame = 0

    const onMove = (event: PointerEvent) => {
      target.current = { x: event.clientX, y: event.clientY }
      if (!initialized.current) {
        current.current = { ...target.current }
        initialized.current = true
      }
    }

    const render = () => {
      const maxX = window.innerWidth - 356
      const maxY = window.innerHeight - 268
      const nextX = Math.max(12, Math.min(target.current.x + 28, maxX))
      const nextY = Math.max(12, Math.min(target.current.y + 28, maxY))
      current.current.x += (nextX - current.current.x) * 0.16
      current.current.y += (nextY - current.current.y) * 0.16
      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0)`
      }
      frame = window.requestAnimationFrame(render)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    frame = window.requestAnimationFrame(render)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.cancelAnimationFrame(frame)
    }
  }, [fine])

  return (
    <section id="work" className="lab-section" aria-labelledby="work-title">
      <div className="lab-wrap">
        <SectionHead index="04" label="SELECTED WORK" note={`ARCHIVE / ${String(projects.length).padStart(2, '0')} ENTRIES`} />

        <div className="work-head">
          <h2 id="work-title" className="work-head__title">
            {site.work.title}
          </h2>
          <p className="work-head__note">{site.work.note}</p>
        </div>

        <div className="work-list" onPointerLeave={() => setHover(null)}>
          {projects.map((project, index) => {
            const number = String(index + 1).padStart(2, '0')
            return (
              <article
                className={`work-row${project.comingSoon ? ' is-sealed' : ''}`}
                key={project.slug}
                onPointerEnter={() => setHover(project)}
              >
                <button
                  className="work-row__hit"
                  type="button"
                  onClick={() => onSelect(project)}
                  aria-label={`Open ${project.title} case study. ${project.category}. ${project.statusLabel}.`}
                  data-cursor="OPEN"
                />

                <span className="work-row__index" aria-hidden="true">
                  {number}
                </span>
                <span className="work-row__title" aria-hidden="true">
                  {project.title}
                </span>
                <span className="work-row__category" aria-hidden="true">
                  {project.category}
                </span>
                <span className="work-row__status" aria-hidden="true">
                  {project.statusLabel}
                </span>

                <span className="work-row__actions">
                  {project.liveUrl ? (
                    <a
                      className="work-row__live"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="VISIT"
                    >
                      LIVE <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                  <span className="work-row__arrow" aria-hidden="true">
                    ↗
                  </span>
                </span>
              </article>
            )
          })}

          <div className="work-reserved">
            <span className="work-reserved__index" aria-hidden="true">
              {site.work.reserved.index}
            </span>
            <div>
              <strong>{site.work.reserved.title}</strong>
              <p>{site.work.reserved.text}</p>
            </div>
          </div>
        </div>
      </div>

      {fine ? (
        <div
          className={`work-preview${hover ? ' is-visible' : ''}${
            hover?.comingSoon ? ' is-sealed' : ''
          }`}
          ref={previewRef}
          aria-hidden="true"
        >
          {hover ? (
            <>
              <div className="work-preview__media">
                {hover.thumbnail ? (
                  <img src={hover.thumbnail} alt="" loading="lazy" decoding="async" />
                ) : (
                  <span>NO PREVIEW</span>
                )}
                {hover.comingSoon ? <span className="work-preview__seal">SEALED</span> : null}
              </div>
              <div className="work-preview__meta">
                <span>{hover.title}</span>
                <span>{hover.comingSoon ? 'CASE STUDY SEALED' : hover.category}</span>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
