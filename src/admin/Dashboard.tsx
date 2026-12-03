import type { MessageRow, ProjectRow } from '../lib/types'

interface DashboardProps {
  projects: ProjectRow[]
  messages: MessageRow[]
  siteSeeded: boolean
  loading: boolean
  seeding: boolean
  seedNote: string
  onSeed: () => void
  onGoTo: (tab: 'projects' | 'site' | 'messages') => void
}

export function Dashboard({
  projects,
  messages,
  siteSeeded,
  loading,
  seeding,
  seedNote,
  onSeed,
  onGoTo,
}: DashboardProps) {
  const published = projects.filter((project) => project.published).length
  const unread = messages.filter((message) => !message.read).length
  const needsSeed = !siteSeeded || projects.length === 0

  return (
    <div className="admin-dashboard">
      <div className="admin-heading">
        <p className="admin-kicker">OVERVIEW</p>
        <h1>Content control.</h1>
        <p className="admin-lede">
          Edit the live site, publish work and read messages. Changes appear after a refresh.
        </p>
      </div>

      <div className="admin-cards">
        <button type="button" className="admin-card" onClick={() => onGoTo('projects')}>
          <span>PROJECTS</span>
          <strong>{loading ? '—' : projects.length}</strong>
          <small>{published} published</small>
        </button>

        <button type="button" className="admin-card" onClick={() => onGoTo('messages')}>
          <span>MESSAGES</span>
          <strong>{loading ? '—' : unread}</strong>
          <small>{messages.length} total</small>
        </button>

        <button type="button" className="admin-card" onClick={() => onGoTo('site')}>
          <span>SITE CONTENT</span>
          <strong>{siteSeeded ? 'CUSTOM' : 'DEFAULT'}</strong>
          <small>{siteSeeded ? 'Edited from the panel' : 'Built-in copy'}</small>
        </button>
      </div>

      <div className="admin-panel">
        <div className="admin-panel__head">
          <h2>Start here</h2>
          <span>ONE-TIME IMPORT</span>
        </div>
        <p className="admin-copy">
          Import the four current projects and the existing copy into the database. Existing edits
          are never overwritten — the import only fills empty areas.
        </p>

        {needsSeed ? (
          <div className="admin-seed">
            <button
              type="button"
              className="admin-button"
              onClick={onSeed}
              disabled={seeding}
            >
              {seeding ? 'IMPORTING…' : 'IMPORT CURRENT CONTENT'}
              <span aria-hidden="true">↗</span>
            </button>
            <p className="admin-status" role="status" aria-live="polite">
              {seedNote}
            </p>
          </div>
        ) : (
          <p className="admin-ok">Current content is already in the database.</p>
        )}
      </div>

      <div className="admin-panel">
        <div className="admin-panel__head">
          <h2>How editing works</h2>
          <span>REFERENCE</span>
        </div>
        <ul className="admin-list">
          <li>
            <strong>Projects</strong> — add a project, upload a cover and gallery, then publish it.
            Hidden projects stay in the database but not on the site.
          </li>
          <li>
            <strong>Site content</strong> — hero, about, capabilities, skills, philosophy and contact
            links. Use one item per line in the multi-line fields.
          </li>
          <li>
            <strong>Messages</strong> — every contact form submission lands in the inbox.
          </li>
          <li>
            There is no autosave. Use the save button at the bottom of each editor.
          </li>
        </ul>
      </div>
    </div>
  )
}
