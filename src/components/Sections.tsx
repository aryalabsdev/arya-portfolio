import { useEffect, useState } from 'react'
import { useSite } from '../content/SiteProvider'
import { isMuted, playSound, setMuted as setAudioMuted } from '../lib/audio'
import { scrollToId } from '../lib/motion'
import { MaskedHeading, Reveal } from './Text'
import { SectionHead } from './SectionHead'
import { ContactForm } from './ContactForm'

function istTime(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(date)
}

/* ---------- 01 / About ---------- */

export function About() {
  const site = useSite()
  return (
    <section id="about" className="lab-section" aria-labelledby="about-title">
      <div className="lab-wrap">
        <SectionHead index="01" label="ABOUT" note="IDENTITY / PRACTICE" />

        <div className="about">
          <div className="about__statement">
            <MaskedHeading
              id="about-title"
              text={site.about.titleTop}
              className="about__line"
            />
            <MaskedHeading text={site.about.titleBottom} className="about__line" />
          </div>

          <div className="about__grid">
            <div className="terminal">
              <div className="terminal__head">
                <span>WHOAMI.EXE</span>
                <span>READ ONLY</span>
              </div>
              <div className="terminal__body">
                <p>
                  <span className="terminal__prompt">&gt;</span> {site.about.lead}
                </p>
                {site.about.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="about__side">
              <dl className="spec">
                <div>
                  <dt>NAME</dt>
                  <dd>{site.name}</dd>
                </div>
                <div>
                  <dt>FROM</dt>
                  <dd>{site.about.profile.from}</dd>
                </div>
                <div>
                  <dt>EDUCATION</dt>
                  <dd>{site.about.profile.education}</dd>
                </div>
                <div>
                  <dt>AGE</dt>
                  <dd>{site.about.profile.age}</dd>
                </div>
                <div>
                  <dt>LANGUAGES</dt>
                  <dd>{site.about.profile.languages}</dd>
                </div>
              </dl>

              <div className="about__block">
                <p className="about__block-title">AREAS OF PRACTICE</p>
                <Reveal className="interest-list">
                  {site.about.interests.map((interest, index) => (
                    <div className="interest-row" key={interest}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      {interest}
                    </div>
                  ))}
                </Reveal>
              </div>

              <div className="about__block">
                <p className="about__block-title">CURRENTLY EXPLORING</p>
                <Reveal className="now-list">
                  {site.about.now.map((item, index) => (
                    <div className="now-row" key={item}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      {item}
                    </div>
                  ))}
                </Reveal>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 02 / 03 Stack ---------- */

type StackTab = 'capabilities' | 'skills'

export function Stack() {
  const site = useSite()
  const [tab, setTab] = useState<StackTab>('capabilities')
  const groups = tab === 'capabilities' ? site.capabilities.groups : site.skills.groups
  const note = tab === 'capabilities' ? site.capabilities.note : site.skills.note

  const switchTab = (next: StackTab) => {
    setTab(next)
    playSound('tick')
  }

  const onTabKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const next: StackTab = tab === 'capabilities' ? 'skills' : 'capabilities'
    switchTab(next)
    window.setTimeout(() => {
      document.getElementById(`tab-${next}`)?.focus()
    }, 0)
  }

  return (
    <section id="stack" className="lab-section" aria-labelledby="stack-title">
      <div className="lab-wrap">
        <SectionHead index="02 / 03" label="STACK" note="CAPABILITIES + SKILLS" />

        <div className="stack">
          <div className="stack__top">
            <h2 id="stack-title" className="stack__title">
              THE TOOLS
              <br />
              I WORK WITH.
            </h2>

            <div className="stack__tabs" role="tablist" aria-label="Stack" onKeyDown={onTabKey}>
              <button
                id="tab-capabilities"
                className={`stack__tab${tab === 'capabilities' ? ' is-active' : ''}`}
                type="button"
                role="tab"
                aria-selected={tab === 'capabilities'}
                aria-controls="stack-panel"
                tabIndex={tab === 'capabilities' ? 0 : -1}
                onClick={() => switchTab('capabilities')}
                data-cursor="SELECT"
              >
                CAPABILITIES <span>03</span>
              </button>
              <button
                id="tab-skills"
                className={`stack__tab${tab === 'skills' ? ' is-active' : ''}`}
                type="button"
                role="tab"
                aria-selected={tab === 'skills'}
                aria-controls="stack-panel"
                tabIndex={tab === 'skills' ? 0 : -1}
                onClick={() => switchTab('skills')}
                data-cursor="SELECT"
              >
                SKILLS &amp; TOOLS <span>03</span>
              </button>
            </div>
          </div>

          <div
            id="stack-panel"
            className="stack__panel"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
          >
            <div className="stack__rows" key={tab}>
              {groups.map((group) => (
                <article className="stack-row" key={group.number}>
                  <span className="stack-row__number" aria-hidden="true">
                    {group.number}
                  </span>
                  <h3 className="stack-row__title">{group.title}</h3>
                  <ul className="stack-row__items">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <span className="stack-row__count" aria-hidden="true">
                    {String(group.items.length).padStart(2, '0')} ITEMS
                  </span>
                </article>
              ))}
            </div>
            <p className="stack__note">{note}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 05 / Philosophy ---------- */

export function Philosophy() {
  const site = useSite()
  return (
    <section id="philosophy" className="lab-section" aria-labelledby="philosophy-title">
      <div className="lab-wrap">
        <SectionHead index="05" label="PHILOSOPHY" note="METHOD / PRINCIPLES" />

        <div className="philosophy">
          <MaskedHeading
            id="philosophy-title"
            text={site.philosophy.titleTop}
            className="philosophy__line"
          />
          <MaskedHeading
            text={site.philosophy.titleBottom}
            className="philosophy__line philosophy__line--serif"
          />

          <div className="philosophy__grid">
            <Reveal className="philosophy__copy">
              {site.philosophy.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </Reveal>

            <div className="principles">
              {site.philosophy.principles.map((principle) => (
                <article className="principle" key={principle.number}>
                  <span className="principle__number">{principle.number}</span>
                  <h3>{principle.title}</h3>
                  <p>{principle.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 06 / Contact ---------- */

export function Contact() {
  const site = useSite()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section id="contact" className="lab-section contact" aria-labelledby="contact-title">
      <div className="lab-wrap">
        <SectionHead index="06" label="CONTACT" note="OPEN CHANNEL" />

        <div className="contact__inner">
          <MaskedHeading
            id="contact-title"
            text={site.contact.titleTop}
            className="contact__line"
          />
          <MaskedHeading
            text={site.contact.titleBottom}
            className="contact__line contact__line--serif"
          />

          <a
            className="contact__mail"
            href={`mailto:${site.links.email}`}
            data-cursor="EMAIL"
          >
            {site.links.email}
          </a>

          <div className="contact__grid">
            <p className="contact__text">{site.contact.text}</p>

            <div className="contact__links">
              <a
                href={site.links.github}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="VISIT"
              >
                GITHUB <span aria-hidden="true">↗</span>
              </a>
              <a
                href={site.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="VISIT"
              >
                LINKEDIN <span aria-hidden="true">↗</span>
              </a>
            </div>

            <p className="contact__status">
              <i aria-hidden="true" />
              AVAILABLE FOR WORK / IST {istTime(now)}
            </p>
          </div>

          <ContactForm email={site.links.email} />
        </div>
      </div>
    </section>
  )
}

/* ---------- Footer ---------- */

export function SiteFooter({ onReplay }: { onReplay: () => void }) {
  const site = useSite()
  const [muted, setMutedState] = useState(isMuted)

  const toggleSound = () => {
    const next = !muted
    setMutedState(next)
    setAudioMuted(next)
    if (!next) playSound('tick')
  }

  return (
    <footer className="site-footer">
      <div className="lab-wrap site-footer__inner">
        <span>© {new Date().getFullYear()} {site.name.toUpperCase()}</span>
        <span className="site-footer__note">MONOCHROME / BUILT WITH INTENTION</span>
        <div className="site-footer__tools">
          <button type="button" onClick={onReplay} data-cursor="REPLAY">
            REPLAY INTRO <span aria-hidden="true">↺</span>
          </button>
          <button type="button" onClick={toggleSound} data-cursor="TOGGLE">
            SOUND {muted ? 'OFF' : 'ON'}
          </button>
          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault()
              scrollToId('top')
            }}
            data-cursor="GO"
          >
            BACK TO TOP <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
