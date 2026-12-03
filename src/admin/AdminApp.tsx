import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { projects as defaultProjects } from '../content/projects'
import {
  defaultSiteContent,
  mergeSiteContent,
  type MessageRow,
  type ProjectRow,
  type SiteContent,
} from '../lib/types'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { Dashboard } from './Dashboard'
import { Login } from './Login'
import { MessagesAdmin } from './MessagesAdmin'
import { projectToRow } from './projectForm'
import { ProjectsAdmin } from './ProjectsAdmin'
import { SetupNotice } from './SetupNotice'
import { SiteAdmin } from './SiteAdmin'
import './admin.css'

type Tab = 'overview' | 'projects' | 'site' | 'messages'

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'overview', label: 'OVERVIEW' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'site', label: 'SITE CONTENT' },
  { id: 'messages', label: 'MESSAGES' },
]

function Unauthorised({
  email,
  detail,
  onSignOut,
}: {
  email: string
  detail: string
  onSignOut: () => void
}) {
  return (
    <div className="admin-auth">
      <div className="admin-auth__card">
        <p className="admin-kicker">AP / ADMIN</p>
        <h1>Not authorised.</h1>
        <p className="admin-auth__copy">
          <strong>{email || 'This account'}</strong> is signed in, but it is not listed in{' '}
          <code>public.admins</code>. Add it in the Supabase SQL editor:
        </p>
        <pre>{`insert into public.admins (user_id)
select id from auth.users where email = '${email || 'you@example.com'}'
on conflict do nothing;`}</pre>
        {detail ? <p className="admin-status is-error">{detail}</p> : null}
        <div className="admin-auth__actions">
          <button type="button" className="admin-button" onClick={onSignOut}>
            SIGN OUT
          </button>
          <a className="admin-textlink" href="/">
            ← Back to the site
          </a>
        </div>
      </div>
    </div>
  )
}

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null)
  const [checking, setChecking] = useState(true)
  const [admin, setAdmin] = useState(false)
  const [adminError, setAdminError] = useState('')

  const [tab, setTab] = useState<Tab>('overview')
  const [siteContent, setSiteContent] = useState<SiteContent>(defaultSiteContent)
  const [projects, setProjects] = useState<ProjectRow[]>([])
  const [messages, setMessages] = useState<MessageRow[]>([])
  const [siteSeeded, setSiteSeeded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dataError, setDataError] = useState('')
  const [seeding, setSeeding] = useState(false)
  const [seedNote, setSeedNote] = useState('')

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Admin — Arya Parekh'

    const existing = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
    const previousRobots = existing?.getAttribute('content') ?? null
    const robots = existing ?? document.createElement('meta')
    if (!existing) {
      robots.name = 'robots'
      document.head.appendChild(robots)
    }
    robots.content = 'noindex, nofollow'

    return () => {
      document.title = previousTitle
      if (previousRobots === null) robots.remove()
      else robots.setAttribute('content', previousRobots)
    }
  }, [])

  useEffect(() => {
    if (!supabase) {
      setChecking(false)
      return
    }

    let active = true
    const client = supabase

    const verify = async (nextSession: Session | null) => {
      if (!active) return
      setSession(nextSession)
      setAdminError('')

      if (!nextSession) {
        setAdmin(false)
        setChecking(false)
        return
      }

      const { data, error } = await client.rpc('is_admin')
      if (!active) return

      if (error) {
        setAdmin(false)
        setAdminError(error.message)
      } else {
        setAdmin(Boolean(data))
        if (!data) setAdminError('Add this user to public.admins to continue.')
      }
      setChecking(false)
    }

    void client.auth.getSession().then(({ data }) => verify(data.session))

    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
      // Defer so Supabase is not called while its auth lock is held.
      window.setTimeout(() => void verify(nextSession), 0)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const loadAll = useCallback(async () => {
    if (!supabase || !admin) return

    setLoading(true)
    setDataError('')

    const [siteResult, projectResult, messageResult] = await Promise.all([
      supabase.from('site_content').select('content').eq('id', 'main').maybeSingle(),
      supabase.from('projects').select('*').order('sort_order').order('created_at'),
      supabase.from('messages').select('*').order('created_at', { ascending: false }),
    ])

    setLoading(false)

    if (siteResult.data?.content) {
      const content = siteResult.data.content as unknown
      setSiteContent(mergeSiteContent(content))
      setSiteSeeded(
        typeof content === 'object' &&
          content !== null &&
          Object.keys(content as Record<string, unknown>).length > 0,
      )
    } else if (!siteResult.error) {
      setSiteContent(defaultSiteContent)
      setSiteSeeded(false)
    }

    if (projectResult.data) setProjects(projectResult.data as ProjectRow[])
    if (messageResult.data) setMessages(messageResult.data as MessageRow[])

    const firstError = siteResult.error || projectResult.error || messageResult.error
    if (firstError) setDataError(firstError.message)
  }, [admin])

  useEffect(() => {
    if (admin) void loadAll()
  }, [admin, loadAll])

  const seed = async () => {
    if (!supabase) return
    setSeeding(true)
    setSeedNote('')

    try {
      const notes: string[] = []

      if (projects.length === 0) {
        const rows = defaultProjects.map((project, index) => projectToRow(project, index))
        const { error } = await supabase.from('projects').insert(rows)
        if (error) throw new Error(error.message)
        notes.push(`${rows.length} projects imported`)
      } else {
        notes.push('Projects skipped (already present)')
      }

      if (!siteSeeded) {
        const { error } = await supabase
          .from('site_content')
          .upsert({ id: 'main', content: defaultSiteContent }, { onConflict: 'id' })
        if (error) throw new Error(error.message)
        notes.push('Site content imported')
      } else {
        notes.push('Site content skipped (already customised)')
      }

      setSeedNote(notes.join('. '))
      await loadAll()
    } catch (error) {
      setSeedNote(error instanceof Error ? error.message : 'Import failed.')
    } finally {
      setSeeding(false)
    }
  }

  const signOut = async () => {
    await supabase?.auth.signOut()
  }

  if (!isSupabaseConfigured) return <SetupNotice />

  if (checking) {
    return (
      <div className="admin-auth">
        <div className="admin-auth__card">
          <p className="admin-kicker">AP / ADMIN</p>
          <h1>Checking access…</h1>
        </div>
      </div>
    )
  }

  if (!session) return <Login />

  if (!admin) {
    return (
      <Unauthorised
        email={session.user.email ?? ''}
        detail={adminError}
        onSignOut={signOut}
      />
    )
  }

  const unread = messages.filter((message) => !message.read).length

  return (
    <div className="admin">
      <header className="admin__bar">
        <a className="admin__brand" href="/">
          AP <span>/ ADMIN</span>
        </a>
        <div className="admin__bar-meta">
          <span className="admin__email">{session.user.email}</span>
          <a href="/" target="_blank" rel="noopener noreferrer">
            VIEW SITE ↗
          </a>
          <button type="button" onClick={() => void signOut()}>
            SIGN OUT
          </button>
        </div>
      </header>

      <div className="admin__body">
        <nav className="admin__nav" aria-label="Admin sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin__navlink${tab === item.id ? ' is-active' : ''}`}
              onClick={() => setTab(item.id)}
              aria-current={tab === item.id ? 'page' : undefined}
            >
              {item.label}
              {item.id === 'messages' && unread > 0 ? (
                <span className="admin__badge">{unread}</span>
              ) : null}
            </button>
          ))}
        </nav>

        <main className="admin__main">
          {dataError ? (
            <p className="admin-status is-error" role="alert">
              {dataError}
            </p>
          ) : null}

          {tab === 'overview' ? (
            <Dashboard
              projects={projects}
              messages={messages}
              siteSeeded={siteSeeded}
              loading={loading}
              seeding={seeding}
              seedNote={seedNote}
              onSeed={() => void seed()}
              onGoTo={setTab}
            />
          ) : null}

          {tab === 'projects' ? (
            <ProjectsAdmin
              rows={projects}
              loading={loading}
              onRefresh={() => void loadAll()}
            />
          ) : null}

          {tab === 'site' ? (
            <SiteAdmin content={siteContent} onSaved={() => void loadAll()} />
          ) : null}

          {tab === 'messages' ? (
            <MessagesAdmin
              messages={messages}
              loading={loading}
              onRefresh={() => void loadAll()}
            />
          ) : null}
        </main>
      </div>
    </div>
  )
}
