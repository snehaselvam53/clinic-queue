
import { useState } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'
import { Logo, Icon, Avatar } from './art.jsx'

const LOOKS = [
  { hair: '#2b2b2b', skin: '#e9b98f' },
  { hair: '#5b3a24', skin: '#c98f66' },
  { hair: '#1f1f1f', skin: '#a8714b' },
]

export default function Landing() {
  const [rows, setRows] = useState([])
  const [offline, setOffline] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [view, setView] = useState('choose')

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
        <div className="brand"><Logo size={40} /><span>CareWell</span></div>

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
          {view === 'choose' ? (
            <>
              <h2 className="signin-title">Welcome to CareWell</h2>
              <p className="sub">Choose how you would like to continue.</p>

              <div style={{ display: 'grid', gap: '1rem' }}>
                <button type="button" onClick={() => setView('qr')}>
                  <Icon name="qr-code" size={22} />
                  Patient Check-in →
                </button>

                <button type="button" className="ghost" onClick={() => setView('staff')}>
                  <Icon name="stethoscope" size={22} />
                  Staff Sign In →
                </button>
              </div>
            </>
          ) : view === 'qr' ? (
            <div style={{ textAlign: 'center' }}>
              <button className="ghost sm" onClick={() => setView('choose')}>
                <Icon name="arrow-left" size={16} /> Back
              </button>

              <h2 className="signin-title" style={{ marginTop: '20px' }}>Patient Check-in</h2>
              <p className="sub">Scan this QR code using your mobile camera.</p>

              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent('https://clinic-queue-pkc8.vercel.app/check-in')}`}
                alt="Patient Check-in QR Code"
                style={{ width: '230px', height: '230px', margin: '20px auto', display: 'block' }}
              />

              <p className="muted">Scan to open the patient registration form.</p>

              <button
                type="button"
                onClick={() => window.location.assign('/check-in')}
                style={{ width: '100%', marginTop: '16px' }}
              >
                <Icon name="user-plus" size={20} /> Register
              </button>
            </div>
          ) : (
            <>
              <button type="button" className="ghost sm" onClick={() => setView('choose')}>
                <Icon name="arrow-left" size={16} /> Back
              </button>

              <h2 className="signin-title" style={{ marginTop: '20px' }}>Staff sign in</h2>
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
            </>
          )}
        </div>
      </section>
    </div>
  )
}
