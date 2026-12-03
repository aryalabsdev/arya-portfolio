import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type LoginStatus = 'idle' | 'sending' | 'sent' | 'error'

export function Login() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<LoginStatus>('idle')
  const [message, setMessage] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase || status === 'sending') return

    setStatus('sending')
    setMessage('')

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${window.location.origin}/admin`,
      },
    })

    if (error) {
      setStatus('error')
      setMessage(error.message)
      return
    }

    setStatus('sent')
    setMessage('Check your inbox for the one-time sign-in link.')
  }

  return (
    <div className="admin-auth">
      <div className="admin-auth__card">
        <p className="admin-kicker">AP / ADMIN</p>
        <h1>Sign in.</h1>
        <p className="admin-auth__copy">
          Use the email address you added in Supabase. I will send a one-time link — no password
          needed.
        </p>

        <form className="admin-form admin-form--narrow" onSubmit={submit}>
          <label className="afield">
            <span>EMAIL</span>
            <input
              className="ainput"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <button className="admin-button" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'SENDING…' : 'SEND SIGN-IN LINK'}
            <span aria-hidden="true">↗</span>
          </button>

          <p
            className={`admin-status${status === 'error' ? ' is-error' : ''}`}
            role="status"
            aria-live="polite"
          >
            {message}
          </p>
        </form>

        <a className="admin-textlink" href="/">
          ← Back to the site
        </a>
      </div>
    </div>
  )
}
