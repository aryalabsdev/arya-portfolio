import { useCallback, useEffect, useState } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './lib/gsap'
import {
  getLenis,
  prefersReducedMotion,
  setLenis,
  supportsWebGL,
  useIsMobile,
  useReducedMotion,
} from './lib/motion'
import type { Project } from './content/projects'
import { BootSequence } from './components/BootSequence'
import { Hello } from './components/Hello'
import { ScrollBackdrop } from './components/ScrollBackdrop'
import { Hud } from './components/Hud'
import { Cursor } from './components/Cursor'
import { CommandMenu } from './components/CommandMenu'
import { Hero } from './components/Hero'
import { Ticker } from './components/Ticker'
import { About, Stack, Philosophy, Contact, SiteFooter } from './components/Sections'
import { Work } from './components/Work'
import { ProjectDialog } from './components/ProjectDialog'
import { SiteProvider } from './content/SiteProvider'

type Stage = 'boot' | 'hello' | 'site'

export default function App() {
  const reducedMotion = useReducedMotion()
  const mobile = useIsMobile()
  const [webgl] = useState(supportsWebGL)
  const [selected, setSelected] = useState<Project | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  // The boot + hello sequence plays on every full page load, as requested.
  const [stage, setStage] = useState<Stage>('boot')
  const [siteReady, setSiteReady] = useState(false)

  useEffect(() => {
    // The boot sequence is an opening, so a reload always starts at the top.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    // Warm the handwriting face during the boot screen so the first hello
    // never flashes a fallback font.
    if (document.fonts) {
      void document.fonts.load('600 100px "Dancing Script"')
    }
  }, [])

  useEffect(() => {
    if (prefersReducedMotion()) return
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      touchMultiplier: 1.4,
    })
    setLenis(lenis)

    const update = () => ScrollTrigger.update()
    const raf = (time: number) => lenis.raf(time * 1000)
    lenis.on('scroll', update)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    document.fonts?.ready.then(() => ScrollTrigger.refresh())

    return () => {
      gsap.ticker.remove(raf)
      lenis.off('scroll', update)
      lenis.destroy()
      setLenis(null)
    }
  }, [])

  useEffect(() => {
    const locked = Boolean(selected) || menuOpen || !siteReady
    document.body.classList.toggle('is-locked', locked)
    const lenis = getLenis()
    if (locked) lenis?.stop()
    else lenis?.start()
  }, [selected, menuOpen, siteReady])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return
      if (stage !== 'site') return
      event.preventDefault()
      setMenuOpen((value) => !value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stage])

  useEffect(() => {
    if (stage !== 'site') return
    ScrollTrigger.refresh()
    const main = document.getElementById('main')
    main?.focus({ preventScroll: true })
  }, [stage])

  const closeDialog = useCallback(() => setSelected(null), [])
  const handleBootEnter = useCallback(() => setStage('hello'), [])
  const handleReveal = useCallback(() => setSiteReady(true), [])
  const handleHelloDone = useCallback(() => setStage('site'), [])
  const openMenu = useCallback(() => setMenuOpen(true), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  const replayIntro = useCallback(() => {
    setMenuOpen(false)
    setSelected(null)
    setSiteReady(false)
    setStage('boot')
    window.scrollTo(0, 0)
    getLenis()?.scrollTo(0, { immediate: true })
  }, [])

  const enable3D = !reducedMotion && !mobile && webgl
  const inert = stage !== 'site' || menuOpen || Boolean(selected)

  return (
    <SiteProvider>
      {stage === 'boot' ? <BootSequence onEnter={handleBootEnter} /> : null}
      {stage === 'hello' ? <Hello onReveal={handleReveal} onDone={handleHelloDone} /> : null}

      <div className="site" inert={inert}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <ScrollBackdrop />

        <Hud onOpenMenu={openMenu} />

        <main id="main" tabIndex={-1}>
          <Hero enable3D={enable3D} introDone={siteReady} />
          <Ticker />
          <About />
          <Stack />
          <Work onSelect={setSelected} />
          <Philosophy />
          <Contact />
        </main>

        <SiteFooter onReplay={replayIntro} />
      </div>

      <Cursor enabled={stage === 'site' && !reducedMotion} />

      <CommandMenu open={menuOpen} onClose={closeMenu} onReplay={replayIntro} />

      {selected ? <ProjectDialog project={selected} onClose={closeDialog} /> : null}
    </SiteProvider>
  )
}
