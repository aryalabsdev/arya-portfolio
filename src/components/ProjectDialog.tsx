import { useEffect, useRef, useState } from 'react'
import type { Project } from '../content/projects'

interface ProjectDialogProps {
  project: Project
  onClose: () => void
}

export function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const lightboxCloseRef = useRef<HTMLButtonElement>(null)
  const galleryTriggerRef = useRef<HTMLElement | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const lightboxIndexRef = useRef<number | null>(null)
  const galleryCountRef = useRef(project.gallery.length)

  useEffect(() => {
    lightboxIndexRef.current = lightboxIndex
    galleryCountRef.current = project.gallery.length
  }, [lightboxIndex, project.gallery.length])

  useEffect(() => setLightboxIndex(null), [project.slug])

  useEffect(() => {
    if (lightboxIndex !== null) lightboxCloseRef.current?.focus()
  }, [lightboxIndex])

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (lightboxIndexRef.current !== null) {
          setLightboxIndex(null)
          window.setTimeout(() => galleryTriggerRef.current?.focus(), 0)
        } else {
          onClose()
        }
        return
      }
      if (
        lightboxIndexRef.current !== null &&
        (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
      ) {
        event.preventDefault()
        setLightboxIndex((current) => {
          if (current === null) return current
          const total = galleryCountRef.current
          return event.key === 'ArrowLeft'
            ? (current - 1 + total) % total
            : (current + 1) % total
        })
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      previous?.focus()
    }
  }, [onClose])

  const caseStudy = project.caseStudy

  return (
    <div className="dialog" role="presentation">
      <button
        className="dialog__backdrop"
        type="button"
        aria-label="Close case study"
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        className="dialog__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        ref={panelRef}
      >
        <div className="dialog__head">
          <div>
            <p className="micro">{project.category}</p>
            <h2 id="dialog-title" className="dialog__title">
              {project.title}
            </h2>
          </div>
          <button
            className="dialog__close"
            type="button"
            aria-label="Close case study"
            ref={closeRef}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {project.comingSoon ? (
          <section className="dialog__sealed">
            <p className="micro">Case study sealed</p>
            <h3>Something is being built.</h3>
            <p>
              The teaser above is an original graphic, not an interface screenshot. The
              verified case study will appear here when the project is ready to document.
            </p>
          </section>
        ) : null}

        {project.thumbnail ? (
          <figure className="dialog__cover">
            <img src={project.thumbnail} alt={`Primary screenshot of ${project.title}`} />
          </figure>
        ) : null}

        <div className="dialog__body">
          <div>
            <section className="dialog__section">
              <h3>Overview</h3>
              <p>{project.fullDescription}</p>
            </section>
            <section className="dialog__section">
              <h3>Motivation</h3>
              <p>{caseStudy.motivation}</p>
            </section>
            <section className="dialog__section">
              <h3>What was built</h3>
              <ul>
                {caseStudy.whatBuilt.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            {caseStudy.features.length ? (
              <section className="dialog__section">
                <h3>Verified features</h3>
                <ul>
                  {caseStudy.features.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ) : null}
            <section className="dialog__section">
              <h3>Current status</h3>
              <p>{caseStudy.currentStatus}</p>
            </section>
            <section className="dialog__section">
              <h3>Development notes</h3>
              <p>{caseStudy.challenges}</p>
            </section>
            <section className="dialog__section">
              <h3>Future work</h3>
              <p>{caseStudy.futureWork}</p>
            </section>
          </div>

          <aside className="dialog__aside">
            <dl>
              <dt>Status</dt>
              <dd>{project.statusLabel}</dd>
              <dt>Technology</dt>
              <dd>
                {project.technologies.length ? (
                  <div className="dialog__tags">
                    {project.technologies.map((tech) => (
                      <span className="dialog__tag" key={tech}>
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span>Not publicly disclosed</span>
                )}
              </dd>
              {project.completionDate ? (
                <>
                  <dt>Completed</dt>
                  <dd>{project.completionDate}</dd>
                </>
              ) : null}
              <dt>Archive</dt>
              <dd>{project.slug}</dd>
            </dl>

            <div className="dialog__links">
              {project.liveUrl ? (
                <a
                  className="dialog__link"
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Live demonstration <span aria-hidden="true">↗</span>
                </a>
              ) : null}
              {project.githubUrl ? (
                <a
                  className="dialog__link"
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub repository <span aria-hidden="true">↗</span>
                </a>
              ) : null}
              {!project.liveUrl && !project.githubUrl ? (
                <p className="micro">No public demo or repository link supplied.</p>
              ) : null}
            </div>
          </aside>
        </div>

        {project.gallery.length ? (
          <section className="dialog__gallery" aria-label="Project screenshots">
            <h3>Screenshots — click to enlarge</h3>
            <div className="dialog__gallery-grid">
              {project.gallery.map((image, index) => (
                <figure className="dialog__figure" key={`${image.src}-${index}`}>
                  <button
                    className="dialog__figure-trigger"
                    type="button"
                    aria-label={`Enlarge screenshot: ${image.caption}`}
                    onClick={(event) => {
                      galleryTriggerRef.current = event.currentTarget
                      setLightboxIndex(index)
                    }}
                  >
                    <img src={image.src} alt={image.alt} decoding="async" />
                  </button>
                  <figcaption>{image.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {lightboxIndex !== null && project.gallery[lightboxIndex] ? (
          <div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Screenshot viewer"
          >
            <button
              className="lightbox__close"
              type="button"
              aria-label="Close screenshot viewer"
              ref={lightboxCloseRef}
              onClick={() => {
                setLightboxIndex(null)
                window.setTimeout(() => galleryTriggerRef.current?.focus(), 0)
              }}
            >
              ×
            </button>
            <img
              className="lightbox__image"
              src={project.gallery[lightboxIndex].src}
              alt={project.gallery[lightboxIndex].alt}
            />
            {project.gallery.length > 1 ? (
              <>
                <button
                  className="lightbox__nav lightbox__nav--prev"
                  type="button"
                  aria-label="Previous screenshot"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + project.gallery.length) % project.gallery.length,
                    )
                  }
                >
                  ←
                </button>
                <button
                  className="lightbox__nav lightbox__nav--next"
                  type="button"
                  aria-label="Next screenshot"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % project.gallery.length)
                  }
                >
                  →
                </button>
              </>
            ) : null}
            <p className="lightbox__caption micro">
              {project.gallery[lightboxIndex].caption} — {lightboxIndex + 1} /{' '}
              {project.gallery.length}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
