import { useState } from 'react'
import { supabase } from '../lib/supabase'
import type { MessageRow } from '../lib/types'

interface MessagesAdminProps {
  messages: MessageRow[]
  loading: boolean
  onRefresh: () => void
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function MessagesAdmin({ messages, loading, onRefresh }: MessagesAdminProps) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  const act = async (id: string, action: () => PromiseLike<{ error: { message: string } | null }>) => {
    if (!supabase) return
    setBusy(id)
    setError('')
    const { error: actionError } = await action()
    setBusy(null)
    if (actionError) {
      setError(actionError.message)
      return
    }
    onRefresh()
  }

  const toggleRead = (message: MessageRow) =>
    act(message.id, () =>
      supabase!.from('messages').update({ read: !message.read }).eq('id', message.id),
    )

  const remove = (message: MessageRow) => {
    if (!window.confirm(`Delete the message from ${message.name}? This cannot be undone.`)) return
    void act(message.id, () => supabase!.from('messages').delete().eq('id', message.id))
  }

  return (
    <div>
      <div className="admin-heading">
        <p className="admin-kicker">MESSAGES</p>
        <h1>Inbox.</h1>
        <p className="admin-lede">
          {messages.length === 0
            ? 'No messages yet. Contact form submissions appear here.'
            : `${messages.length} message${messages.length === 1 ? '' : 's'} received.`}
        </p>
      </div>

      {error ? <p className="admin-status is-error">{error}</p> : null}

      {loading ? (
        <p className="admin-ok">Loading messages…</p>
      ) : messages.length === 0 ? (
        <div className="admin-empty">
          <strong>Nothing here yet.</strong>
          <p>The contact form saves each submission to this inbox.</p>
        </div>
      ) : (
        <div className="admin-messages">
          {messages.map((message) => (
            <article
              className={`admin-message${message.read ? '' : ' is-unread'}`}
              key={message.id}
            >
              <header className="admin-message__head">
                <div>
                  <strong>{message.name}</strong>
                  <a href={`mailto:${message.email}`}>{message.email}</a>
                </div>
                <div className="admin-message__meta">
                  <span>{formatDate(message.created_at)}</span>
                  {!message.read ? <span className="admin-tag">NEW</span> : null}
                </div>
              </header>

              {message.subject ? (
                <p className="admin-message__subject">{message.subject}</p>
              ) : null}
              <p className="admin-message__body">{message.message}</p>

              <div className="admin-message__actions">
                <button
                  type="button"
                  className="admin-small"
                  onClick={() => void toggleRead(message)}
                  disabled={busy === message.id}
                >
                  {message.read ? 'MARK UNREAD' : 'MARK READ'}
                </button>
                <a
                  className="admin-small"
                  href={`mailto:${message.email}?subject=${encodeURIComponent(
                    `Re: ${message.subject || 'your message'}`,
                  )}`}
                >
                  REPLY ↗
                </a>
                <button
                  type="button"
                  className="admin-small admin-small--danger"
                  onClick={() => remove(message)}
                  disabled={busy === message.id}
                >
                  DELETE
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
