import { useState } from 'react'
import { supabase } from './supabase'
import { Logo, ClinicScene } from './art.jsx'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function signIn(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError('Email or password is wrong. Check and try again.')
    setBusy(false)
  }

  return (
    <div className="login-wrap">
      <aside className="login-art">
        <div className="brand"><Logo size={40} /><span>Clinic Queue</span></div>
        <ClinicScene />
        <p>Know your turn. No more asking the desk.</p>
      </aside>
      <main className="login">
        <h1>Welcome back</h1>
        <p className="sub">Sign in as front desk or doctor.</p>
        <form onSubmit={signIn}>
          <label>
            Email
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <a className="public-link" href="/display">Open the waiting-room screen</a>
      </main>
    </div>
  )
}
