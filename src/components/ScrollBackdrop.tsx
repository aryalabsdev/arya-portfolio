import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/motion'

/**
 * A quiet architectural layer that drifts for the full length of the page.
 * It is fixed, decorative, aria-hidden and costs no WebGL work.
 */
export function ScrollBackdrop() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return

    const trigger = () => ({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
      invalidateOnRefresh: true,
    })

    const ctx = gsap.context(() => {
      gsap.to('.backdrop__grid', {
        xPercent: -7,
        yPercent: -5,
        ease: 'none',
        scrollTrigger: trigger(),
      })
      gsap.to('.backdrop__ring--one', {
        yPercent: -42,
        rotation: 14,
        ease: 'none',
        scrollTrigger: trigger(),
      })
      gsap.to('.backdrop__ring--two', {
        yPercent: 28,
        rotation: -18,
        ease: 'none',
        scrollTrigger: trigger(),
      })
      gsap.to('.backdrop__ring--three', {
        yPercent: -70,
        rotation: 9,
        ease: 'none',
        scrollTrigger: trigger(),
      })
      gsap.to('.backdrop__entity--one', {
        rotation: 130,
        xPercent: 28,
        yPercent: -18,
        scale: 1.12,
        ease: 'none',
        scrollTrigger: trigger(),
      })
      gsap.to('.backdrop__entity--two', {
        rotation: -160,
        xPercent: -24,
        yPercent: 24,
        scale: 0.88,
        ease: 'none',
        scrollTrigger: trigger(),
      })
      gsap.to('.backdrop__beam', {
        y: () => window.innerHeight * 0.82,
        ease: 'none',
        scrollTrigger: trigger(),
      })
      gsap.fromTo(
        '.backdrop__progress',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: trigger() },
      )

      // Section headers drift in both directions with the scroll position.
      Array.from(document.querySelectorAll<HTMLElement>('.lab-section__head')).forEach(
        (head) => {
          gsap.fromTo(
            head,
            { y: 22 },
            {
              y: -22,
              ease: 'none',
              scrollTrigger: {
                trigger: head,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            },
          )
        },
      )

      // A hairline sweeps across whenever the scroll direction changes.
      let lastDirection = 1

      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          if (self.direction === lastDirection) return
          lastDirection = self.direction
          const selector =
            self.direction === 1 ? '.backdrop__sweep--down' : '.backdrop__sweep--up'
          gsap.killTweensOf(selector)
          gsap.fromTo(
            selector,
            { scaleX: 0, opacity: 0.85 },
            {
              scaleX: 1,
              opacity: 0,
              duration: 1.1,
              ease: 'power2.out',
              transformOrigin: self.direction === 1 ? 'left center' : 'right center',
            },
          )
        },
      })
    }, ref)

    return () => ctx.revert()
  }, [])

  return (
    <div className="backdrop" ref={ref} aria-hidden="true">
        <div className="backdrop__grid">
          {Array.from({ length: 8 }, (_, index) => (
            <span className="backdrop__v" key={`v-${index}`} style={{ left: `${(index + 1) * 12.5}%` }} />
          ))}
          {Array.from({ length: 5 }, (_, index) => (
            <span className="backdrop__h" key={`h-${index}`} style={{ top: `${(index + 1) * 20}%` }} />
          ))}
        </div>
        <div className="backdrop__ring backdrop__ring--one" />
        <div className="backdrop__ring backdrop__ring--two" />
        <div className="backdrop__ring backdrop__ring--three" />

        <svg className="backdrop__entity backdrop__entity--one" viewBox="0 0 400 400" aria-hidden="true">
          <circle cx="200" cy="200" r="152" />
          <circle cx="200" cy="200" r="108" />
          <circle cx="200" cy="200" r="62" />
          <path d="M200 18V382 M18 200H382" />
          <path d="M82 82L318 318 M318 82L82 318" />
        </svg>
        <svg className="backdrop__entity backdrop__entity--two" viewBox="0 0 400 400" aria-hidden="true">
          <circle cx="200" cy="200" r="158" strokeDasharray="2 9" />
          <circle cx="200" cy="200" r="116" />
          <circle cx="200" cy="200" r="68" />
          <path d="M200 42L358 200L200 358L42 200Z" />
          <path d="M200 126L274 200L200 274L126 200Z" />
        </svg>

        <div className="backdrop__beam" />
        <div className="backdrop__sweep backdrop__sweep--down" />
        <div className="backdrop__sweep backdrop__sweep--up" />
        <div className="backdrop__progress" />
    </div>
  )
}
