import { useEffect, useRef, type ReactNode } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/motion'

interface SplitTextProps {
  text: string
  className?: string
}

/** Word-level masking for clean editorial reveals. */
export function SplitText({ text, className }: SplitTextProps) {
  const words = text.split(' ')
  return (
    <span className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className="split-mask">
            <span className="split-word">{word}</span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </span>
  )
}

interface MaskedHeadingProps {
  text: string
  level?: 'h1' | 'h2' | 'h3'
  className?: string
  id?: string
  delay?: number
  immediate?: boolean
  /** Holds the heading below its mask until the opening sequence completes. */
  paused?: boolean
}

export function MaskedHeading({
  text,
  level = 'h2',
  className = '',
  id,
  delay = 0,
  immediate = false,
  paused = false,
}: MaskedHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null)
  const Tag = level

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return
    const words = ref.current.querySelectorAll('.split-word')

    if (paused) {
      gsap.set(words, { yPercent: 115 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1,
          delay,
          stagger: 0.06,
          ease: 'power4.out',
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: ref.current,
                start: 'top 88%',
                toggleActions: 'play reverse play reverse',
              },
        },
      )
    }, ref)
    return () => ctx.revert()
  }, [delay, immediate, text, paused])

  return (
    <Tag ref={ref} id={id} className={className}>
      <SplitText text={text} />
    </Tag>
  )
}

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  stagger?: number
}

/** Scroll-triggered reveal for the direct children of the wrapper. */
export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 26,
  stagger = 0.08,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current!.children,
        { y, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          delay,
          stagger,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 88%',
            toggleActions: 'play reverse play reverse',
          },
        },
      )
    }, ref)
    return () => ctx.revert()
  }, [delay, stagger, y])

  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}
