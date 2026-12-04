import { useState } from 'react'
import { supabase } from './supabase'
import { Logo, Icon } from './art.jsx'

// Staff sign-in. A photo panel sits beside the form on larger screens.
export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function signIn(e) {
    e.preventDefault()
    setBusy(true); setError(''); setMessage('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError('Email or password is incorrect. Please try again.')
    setBusy(false)
  }

  async function resetPassword() {
    if (!email.trim()) { setError('Enter your email first to reset your password.'); return }
    setError(''); setMessage('')
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + '/login' })
    if (error) setError('Could not send the reset link. Please contact your clinic administrator.')
    else setMessage('Password reset link sent. Please check your email.')
  }

  return (
    <main className="auth-page">
      <section className="auth-form-panel">
        <a className="site-brand" href="/" aria-label="Carewell home"><Logo size={44} /><span>Carewell</span></a>
        <div className="auth-form-content">
          <span className="eyebrow"><span className="eyebrow-dot" /> STAFF PORTAL</span>
          <h1>Sign in</h1>
          <p className="sub">Welcome back. Sign in to manage today's Carewell queue.</p>
          <form onSubmit={signIn}>
            <label>Email address
              <input type="email" autoComplete="username" placeholder="name@carewell.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>Password
              <span className="pw">
                <input type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" className="ghost sm" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
              </span>
            </label>
            <div className="auth-options">
              <span className="muted">Authorized clinic staff only</span>
              <button type="button" className="text-button" onClick={resetPassword}>Forgot password?</button>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            {message && <p className="success" role="status">{message}</p>}
            <button disabled={busy}>{busy ? 'Signing in…' : 'Sign in to your account'} <Icon name="arrow" size={18} /></button>
          </form>
          <a className="auth-back" href="/">← Back to home</a>
        </div>
        <p className="muted auth-legal">Secure access · Carewell</p>
      </section>
      <aside className="auth-photo-panel">
        <div className="auth-photo-overlay" />
        <div className="photo-copy">
          <span className="photo-kicker">CARE, WITHOUT THE WAIT</span>
          <h2>Every patient.<br />A little more at ease.</h2>
          <p>A smoother clinic experience starts with a well-organized queue.</p>
        </div>
      </aside>
    </main>
  )
}
