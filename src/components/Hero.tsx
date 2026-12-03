import { lazy, Suspense, useEffect, useRef } from 'react'
import { useSite } from '../content/SiteProvider'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion, scrollToId } from '../lib/motion'
import { MaskedHeading } from './Text'
import { StaticSculpture } from './StaticSculpture'

/** WebGL code is a separate chunk and is only fetched on capable desktops. */
const Scene3D = lazy(() =>
  import('./Scene3D').then((module) => ({ default: module.Scene3D })),
)

interface HeroProps {
  enable3D: boolean
  introDone: boolean
}

export function Hero({ enable3D, introDone }: HeroProps) {
  const site = useSite()
  const heroRef = useRef<HTMLElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const nameParts = site.name.trim().toUpperCase().split(/\s+/)
  const heroFirst = nameParts[0] || 'ARYA'
  const heroRest = nameParts.slice(1).join(' ')

  useEffect(() => {
    if (prefersReducedMotion() || !heroRef.current || !innerRef.current) return

    const ctx = gsap.context(() => {
      if (!introDone) {
        gsap.set(
          ['.lab-hero__meta', '.lab-hero__support', '.lab-hero__status', '.lab-hero__foot'],
          { y: 18, opacity: 0 },
        )
        return
      }

      gsap.fromTo(
        ['.lab-hero__meta', '.lab-hero__support', '.lab-hero__status', '.lab-hero__foot'],
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'power3.out' },
      )
      gsap.to(innerRef.current, {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, heroRef)

    return () => ctx.revert()
  }, [introDone])

  return (
    <section id="top" className="lab-hero" ref={heroRef} aria-label={`${site.name}, independent developer`}>
      <div className="lab-hero__canvas">
        {enable3D ? (
          <Suspense fallback={<StaticSculpture />}>
            <Scene3D />
          </Suspense>
        ) : (
          <StaticSculpture />
        )}
      </div>

      <div className="lab-hero__frame" aria-hidden="true">
        <span className="lab-hero__cross lab-hero__cross--tl" />
        <span className="lab-hero__cross lab-hero__cross--tr" />
        <span className="lab-hero__cross lab-hero__cross--bl" />
        <span className="lab-hero__cross lab-hero__cross--br" />
        <span className="lab-hero__frame-label">OBJECT 001 / LIVE</span>
      </div>

      <div className="lab-wrap lab-hero__inner" ref={innerRef}>
        <div className="lab-hero__meta">
          <span>[ 00 / INDEX ]</span>
          <span>INDEPENDENT DEVELOPER / PORTFOLIO 2026</span>
        </div>

        <div className="lab-hero__title">
          <MaskedHeading
            id="hero-title"
            level="h1"
            text={heroFirst}
            className="lab-hero__line"
            immediate
            paused={!introDone}
            delay={0.05}
          />
          {heroRest ? (
            <MaskedHeading
              level="h2"
              text={heroRest}
              className="lab-hero__line"
              immediate
              paused={!introDone}
              delay={0.18}
            />
          ) : null}
        </div>

        <div className="lab-hero__lower">
          <p className="lab-hero__support">{site.hero.support}</p>
          <p className="lab-hero__status">
            <i aria-hidden="true" />
            AVAILABLE FOR WORK
          </p>
        </div>

        <div className="lab-hero__foot">
          <a
            className="lab-hero__scroll"
            href="#about"
            onClick={(event) => {
              event.preventDefault()
              scrollToId('about')
            }}
            data-cursor="GO"
          >
            <span>SCROLL TO EXPLORE</span>
            <i aria-hidden="true" />
          </a>
          <span className="lab-hero__index">{site.hero.index}</span>
        </div>
      </div>
    </section>
  )
}
