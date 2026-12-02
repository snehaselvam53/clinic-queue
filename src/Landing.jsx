import { useState } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'
import { Logo, Icon, Avatar } from './art.jsx'

const LOOKS = [
  { hair: '#2b2b2b', skin: '#e9b98f' },
  { hair: '#5b3a24', skin: '#c98f66' },
  { hair: '#1f1f1f', skin: '#a8714b' },
]

// The first page anyone sees: a live board for patients, and the staff sign-in.
export default function Landing() {
  const [rows, setRows] = useState([])
  const [offline, setOffline] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  usePoll(async () => {
    const { data, error } = await supabase.from('display_queue').select('*').order('queue_no')
    if (error) { setOffline(true); return }
    setOffline(false)
    setRows(data)
  }, 4000)

  const doctors = [...new Map(rows.map((r) => [r.doctor_id, r.doctor_name])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))

  async function signIn(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError('Email or password is wrong. Check and try again.')
    setBusy(false)
  }

  return (
    <div className="land">
      <section className="land-left">
        <div className="brand"><Logo size={40} /><span>Clinic Queue</span></div>

        <div className="land-copy">
          <h1>Know your turn.<br />No more asking the desk.</h1>
          <p>See who the doctor is calling right now. Only token numbers are shown, never names.</p>
        </div>

        <div className="board" aria-live="polite">
          <div className="board-head">
            <span className="live-dot" /> Live waiting room
            <a className="board-link" href="/display" target="_blank" rel="noreferrer">Full screen <Icon name="arrow" size={16} /></a>
          </div>
          {offline && <p className="reconnect">Reconnecting…</p>}
          {doctors.map(([id, name], i) => {
            const mine = rows.filter((r) => r.doctor_id === id && r.queue_label)
            const calling = mine.find((r) => r.status === 'called')
            const next = mine.filter((r) => r.status === 'waiting').slice(0, 3)
            return (
              <div className="board-row" key={id}>
                <Avatar size={46} bg="#ffffff26" {...LOOKS[i % LOOKS.length]} label={name} />
                <div>
                  <strong>{name}</strong>
                  <p className="soft">{next.length ? `Next: ${next.map((r) => r.queue_label).join(' · ')}` : 'No one waiting'}</p>
                </div>
                <div className="board-now">
                  <span className="soft">Now calling</span>
                  <span className="token">{calling ? calling.queue_label : '—'}</span>
                </div>
              </div>
            )
          })}
          {!doctors.length && !offline && <p className="soft">Loading…</p>}
        </div>

        <ul className="land-points">
          <li><Icon name="clock" size={18} /> Updates every few seconds</li>
          <li><Icon name="users" size={18} /> Names are never shown</li>
          <li><Icon name="monitor" size={18} /> Works on any phone</li>
        </ul>
      </section>

      <section className="land-right">
        <div className="signin-card">
          <h2 className="signin-title">Staff sign in</h2>
          <p className="sub">For the front desk and doctors. Patients do not need to sign in.</p>
          <form onSubmit={signIn}>
            <label>
              Email
              <input type="email" autoComplete="username" placeholder="you@clinic.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              Password
              <span className="pw">
                <input type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" className="ghost sm" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
              </span>
            </label>
            {error && <p className="error" role="alert">{error}</p>}
            <button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
          <p className="muted help">Need an account? Ask the clinic admin.</p>
        </div>
      </section>
    </div>
  )
}
