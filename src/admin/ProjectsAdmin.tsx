import { useState } from 'react'
import type { ProjectStatus } from '../content/projects'
import { supabase } from '../lib/supabase'
import { isProjectStatus, type ProjectRow } from '../lib/types'

const STATUS_TAG: Record<ProjectStatus, string> = {
  'completed-study': 'STUDY',
  live: 'LIVE',
  'in-progress': 'IN PROGRESS',
  'coming-soon': 'COMING SOON',
}
import { ProjectEditor } from './ProjectEditor'

interface ProjectsAdminProps {
  rows: ProjectRow[]
  loading: boolean
  onRefresh: () => void
}

export function ProjectsAdmin({ rows, loading, onRefresh }: ProjectsAdminProps) {
  const [editing, setEditing] = useState<ProjectRow | 'new' | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  const togglePublished = async (row: ProjectRow) => {
    if (!supabase) return
    setBusy(row.id)
    setError('')
    const { error: updateError } = await supabase
      .from('projects')
      .update({ published: !row.published })
      .eq('id', row.id)
    setBusy(null)
    if (updateError) {
      setError(updateError.message)
      return
    }
    onRefresh()
  }

  const remove = async (row: ProjectRow) => {
    if (!supabase) return
    if (!window.confirm(`Delete "${row.title}"? This cannot be undone.`)) return

    setBusy(row.id)
    setError('')
    const { error: deleteError } = await supabase.from('projects').delete().eq('id', row.id)
    setBusy(null)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    onRefresh()
  }

  const move = async (index: number, direction: -1 | 1) => {
    if (!supabase) return
    const target = index + direction
    if (target < 0 || target >= rows.length) return

    const ordered = [...rows]
    ;[ordered[index], ordered[target]] = [ordered[target], ordered[index]]

    setBusy(rows[index].id)
    setError('')
    const results = await Promise.all(
      ordered.map((row, order) =>
        supabase!.from('projects').update({ sort_order: order }).eq('id', row.id),
      ),
    )
    setBusy(null)

    const failed = results.find((result) => result.error)
    if (failed?.error) {
      setError(failed.error.message)
      return
    }
    onRefresh()
  }

  if (editing) {
    return (
      <ProjectEditor
        key={editing === 'new' ? 'new' : editing.id}
        row={editing === 'new' ? null : editing}
        defaultOrder={rows.length}
        onSaved={() => {
          setEditing(null)
          onRefresh()
        }}
        onCancel={() => setEditing(null)}
      />
    )
  }

  return (
    <div>
      <div className="admin-heading admin-heading--row">
        <div>
          <p className="admin-kicker">PROJECTS</p>
          <h1>Work archive.</h1>
          <p className="admin-lede">
            Add, edit, reorder or hide entries. Hidden projects stay here but disappear from the
            homepage.
          </p>
        </div>
        <button type="button" className="admin-button" onClick={() => setEditing('new')}>
          ADD PROJECT <span aria-hidden="true">＋</span>
        </button>
      </div>

      {error ? <p className="admin-status is-error">{error}</p> : null}

      {loading ? (
        <p className="admin-ok">Loading projects…</p>
      ) : rows.length === 0 ? (
        <div className="admin-empty">
          <strong>No projects in the database yet.</strong>
          <p>Import the current content from the overview, or add a project from scratch.</p>
          <button type="button" className="admin-button" onClick={() => setEditing('new')}>
            ADD THE FIRST PROJECT <span aria-hidden="true">↗</span>
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">ORDER</th>
                <th scope="col">PROJECT</th>
                <th scope="col">STATUS</th>
                <th scope="col">VISIBLE</th>
                <th scope="col">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id}>
                  <td>
                    <div className="admin-order">
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <div>
                        <button
                          type="button"
                          className="admin-icon"
                          onClick={() => void move(index, -1)}
                          disabled={index === 0 || busy === row.id}
                          aria-label={`Move ${row.title} up`}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="admin-icon"
                          onClick={() => void move(index, 1)}
                          disabled={index === rows.length - 1 || busy === row.id}
                          aria-label={`Move ${row.title} down`}
                        >
                          ↓
                        </button>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="admin-project">
                      {row.thumbnail_url ? (
                        <img src={row.thumbnail_url} alt="" />
                      ) : (
                        <span className="admin-project__empty">NO IMG</span>
                      )}
                      <div>
                        <strong>{row.title}</strong>
                        <small>/{row.slug}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="admin-tag">
                      {isProjectStatus(row.status) ? STATUS_TAG[row.status] : row.status || 'UNKNOWN'}
                    </span>
                  </td>
                  <td>
                    <span className={`admin-dot${row.published ? ' is-on' : ''}`}>
                      {row.published ? 'LIVE' : 'HIDDEN'}
                    </span>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-small"
                        onClick={() => setEditing(row)}
                      >
                        EDIT
                      </button>
                      <button
                        type="button"
                        className="admin-small"
                        onClick={() => void togglePublished(row)}
                        disabled={busy === row.id}
                      >
                        {row.published ? 'HIDE' : 'PUBLISH'}
                      </button>
                      {row.live_url ? (
                        <a
                          className="admin-small"
                          href={row.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          OPEN ↗
                        </a>
                      ) : null}
                      <button
                        type="button"
                        className="admin-small admin-small--danger"
                        onClick={() => void remove(row)}
                        disabled={busy === row.id}
                      >
                        DELETE
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
