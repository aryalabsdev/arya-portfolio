import { useState, type FormEvent } from 'react'
import { sendMessage } from '../lib/content'
import { MESSAGE_LIMITS } from '../lib/types'
import { useSiteStatus } from '../content/SiteProvider'

type Status = 'idle' | 'sending' | 'success' | 'error'

const EMPTY = { name: '', email: '', subject: '', message: '', company: '' }

export function ContactForm({ email }: { email: string }) {
  const { connected } = useSiteStatus()
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState<Status>('idle')
  const [feedback, setFeedback] = useState('')

  const update = (field: keyof typeof EMPTY, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    if (status === 'error' || status === 'success') {
      setStatus('idle')
      setFeedback('')
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return

    // Honeypot: real visitors never fill this hidden field.
    if (form.company.trim()) {
      setStatus('success')
      setFeedback('Message received. Thank you.')
      setForm(EMPTY)
      return
    }

    setStatus('sending')
    setFeedback('')

    const result = await sendMessage({
      name: form.name,
      email: form.email,
      subject: form.subject,
      message: form.message,
    })

    if (result.ok) {
      setStatus('success')
      setFeedback('Message received. I will get back to you.')
      setForm(EMPTY)
      return
    }

    setStatus('error')
    setFeedback(result.error)
  }

  return (
    <form className="contact-form" onSubmit={submit} aria-labelledby="contact-form-title">
      <div className="contact-form__head">
        <h3 id="contact-form-title">SEND A MESSAGE</h3>
        <span>{connected ? 'DIRECT TO INBOX' : 'FORM OFFLINE'}</span>
      </div>

      {!connected ? (
        <p className="contact-form__note">
          The form is not connected yet. Email{' '}
          <a href={`mailto:${email}`}>{email}</a> directly.
        </p>
      ) : null}

      <div className="contact-form__grid">
        <label className="contact-form__field">
          <span>NAME</span>
          <input
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={MESSAGE_LIMITS.name}
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
          />
        </label>

        <label className="contact-form__field">
          <span>EMAIL</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={MESSAGE_LIMITS.email}
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
          />
        </label>

        <label className="contact-form__field contact-form__field--wide">
          <span>
            SUBJECT <i>OPTIONAL</i>
          </span>
          <input
            name="subject"
            type="text"
            maxLength={MESSAGE_LIMITS.subject}
            value={form.subject}
            onChange={(event) => update('subject', event.target.value)}
          />
        </label>

        <label className="contact-form__field contact-form__field--wide">
          <span>MESSAGE</span>
          <textarea
            name="message"
            rows={4}
            required
            maxLength={MESSAGE_LIMITS.message}
            value={form.message}
            onChange={(event) => update('message', event.target.value)}
          />
        </label>
      </div>

      <label className="contact-form__hp" aria-hidden="true">
        COMPANY
        <input
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.company}
          onChange={(event) => update('company', event.target.value)}
        />
      </label>

      <div className="contact-form__foot">
        <p
          className={`contact-form__status contact-form__status--${status}`}
          role="status"
          aria-live="polite"
        >
          {feedback}
        </p>

        <button
          className="contact-form__submit"
          type="submit"
          disabled={!connected || status === 'sending'}
          data-cursor="SEND"
        >
          {status === 'sending' ? 'SENDING…' : 'SEND MESSAGE'}
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </form>
  )
}
