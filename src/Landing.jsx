import { useState } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'
import { Logo, Icon, Avatar } from './art.jsx'

const LOOKS = [
  { hair: '#2b2b2b', skin: '#e9b98f' },
  { hair: '#5b3a24', skin: '#c98f66' },
  { hair: '#1f1f1f', skin: '#a8714b' },
]

const STEPS = [
  { icon: 'userplus', title: 'Register at the front desk', text: 'Share your name, age and mobile number. The desk hands you a printed token such as A012.' },
  { icon: 'monitor', title: 'Watch for your number', text: 'Your token appears under "Next" on the waiting-room screen and on this page.' },
  { icon: 'steth', title: 'Meet your doctor', text: 'When your number shows under "Now calling", please go to the consultation room.' },
]

const FEATURES = [
  { icon: 'ticket', title: 'Fair numbering', text: 'Every token is issued by the system and never typed by hand. Two desks never give the same number.' },
  { icon: 'shield', title: 'Privacy first', text: 'Screens show token numbers only. Patient details are protected inside the database.' },
  { icon: 'refresh', title: 'Live updates', text: 'The queue refreshes every few seconds by itself. No reloading needed.' },
  { icon: 'steth', title: 'A queue for each doctor', text: 'Every doctor sees only their own patients and calls the next one with a tap.' },
  { icon: 'phone', title: 'Works on any phone', text: 'Check your turn from the waiting room or from home on a phone, tablet or computer.' },
  { icon: 'globe', title: 'English and Tamil', text: 'The waiting-room screen switches between English and Tamil with one button.' },
]

// Public home page: what Carewell is, a live queue for patients, and the way in for staff.
export default function Landing() {
  const [rows, setRows] = useState([])
  const [offline, setOffline] = useState(false)

  usePoll(async () => {
    const { data, error } = await supabase.from('display_queue').select('*').order('queue_no')
    if (error) { setOffline(true); return }
    setOffline(false)
    setRows(data ?? [])
  }, 4000)

  const doctors = [...new Map(rows.map((r) => [r.doctor_id, r.doctor_name])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))

  return (
    <main className="site">
      <header className="site-nav">
        <a className="site-brand" href="/"><Logo size={40} /><span>Carewell</span></a>
        <nav aria-label="Main navigation">
          <a href="#home">Home</a>
          <a href="#live">Live queue</a>
          <a href="#how">How it works</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="btn-link" href="/login">Staff sign in <Icon name="arrow" size={18} /></a>
      </header>

      <section className="site-hero" id="home">
        <div className="site-hero-shade" />
        <div className="site-hero-content">
          <span className="eyebrow"><span className="eyebrow-dot" /> CARE THAT FLOWS BETTER</span>
          <h1>Thoughtful care.<br /><em>Smoother visits.</em></h1>
          <p className="lead">Welcome to Carewell. See who the doctor is calling right now, from the waiting room or from your phone. No names on screen, no guessing, no crowding at the desk.</p>
          <div className="site-actions">
            <a className="btn-link amber" href="#live">Check the live queue <Icon name="arrow" size={18} /></a>
            <a className="btn-link light" href="/display">Open waiting-room screen</a>
          </div>
          <p className="hero-proof"><Icon name="check" size={18} /> Updated every few seconds · English and Tamil</p>
        </div>
        <div className="hero-caption"><span className="live-dot" /> A more welcoming care experience</div>
      </section>

      <section className="band" id="live">
        <div className="section">
          <div className="live-head">
            <div className="section-head">
              <span className="eyebrow"><span className="eyebrow-dot" /> LIVE WAITING ROOM</span>
              <h2>Who is being called right now</h2>
              <p>Token numbers only. Your name is never shown.</p>
            </div>
            <a className="btn-link" href="/display">Full screen <Icon name="arrow" size={18} /></a>
          </div>
          {offline && <p className="reconnect dark">Reconnecting…</p>}
          <div className="live-grid" aria-live="polite">
            {doctors.map(([id, name], i) => {
              const mine = rows.filter((r) => r.doctor_id === id && r.queue_label)
              const calling = mine.find((r) => r.status === 'called')
              const next = mine.filter((r) => r.status === 'waiting').slice(0, 3)
              return (
                <article className="live-card" key={id}>
                  <header>
                    <Avatar size={52} {...LOOKS[i % LOOKS.length]} label={name} />
                    <div><h3>{name}</h3><p className="muted">Consulting doctor</p></div>
                  </header>
                  <span className="label">Now calling</span>
                  <p className="token big-token">{calling ? calling.queue_label : '—'}</p>
                  <span className="label">Up next</span>
                  {next.length ? <ul className="chips">{next.map((r) => <li key={r.queue_label}>{r.queue_label}</li>)}</ul> : <p className="muted">No one waiting</p>}
                </article>
              )
            })}
            {!doctors.length && !offline && <p className="muted">Loading the queue…</p>}
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="section-head">
          <span className="eyebrow"><span className="eyebrow-dot" /> FOR PATIENTS</span>
          <h2>How your visit works</h2>
          <p>Three simple steps from the front desk to the consultation room.</p>
        </div>
        <div className="card-grid">
          {STEPS.map((s, i) => (
            <article className="feature-card" key={s.title}>
              <span className="step-n">0{i + 1}</span>
              <span className="stat-i teal"><Icon name={s.icon} /></span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="band alt">
        <div className="section">
          <div className="section-head">
            <span className="eyebrow"><span className="eyebrow-dot" /> WHY CAREWELL</span>
            <h2>Calm for patients. Clear for staff.</h2>
          </div>
          <div className="card-grid three">
            {FEATURES.map((f) => (
              <article className="feature-card" key={f.title}>
                <span className="stat-i green"><Icon name={f.icon} /></span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section teams">
        <div className="teams-photo" role="img" aria-label="A clinician at work" />
        <div>
          <span className="eyebrow"><span className="eyebrow-dot" /> FOR CLINIC TEAMS</span>
          <h2>Simple tools for the front desk and doctors</h2>
          <ul className="check-list">
            <li><Icon name="check" size={20} /><span><b>Front desk:</b> register patients, print tokens and watch every queue on one dashboard.</span></li>
            <li><Icon name="check" size={20} /><span><b>Doctors:</b> call the next patient, finish a visit and see waiting times at a glance.</span></li>
            <li><Icon name="check" size={20} /><span><b>Everyone:</b> patients per hour and recent activity keep the team informed.</span></li>
          </ul>
          <a className="btn-link" href="/login">Staff sign in <Icon name="arrow" size={18} /></a>
        </div>
      </section>

      <section className="section about" id="about">
        <div className="about-mark"><Logo size={54} /><span>Carewell</span></div>
        <div>
          <span className="eyebrow"><span className="eyebrow-dot" /> ABOUT CAREWELL</span>
          <h2>Care begins with<br /><em>a better experience.</em></h2>
          <p>Carewell helps clinic teams coordinate patient visits with a simple queue workflow. Staff tools support patient registration and doctor queues, while the public display keeps token updates visible to every visitor.</p>
        </div>
        <div className="about-points">
          <article><b>01</b><span>Organized registration</span></article>
          <article><b>02</b><span>Clear doctor workflows</span></article>
          <article><b>03</b><span>Helpful public updates</span></article>
        </div>
      </section>

      <section className="band" id="contact">
        <div className="section contact">
          <span className="eyebrow"><span className="eyebrow-dot" /> WE'RE HERE TO HELP</span>
          <h2>Contact Carewell</h2>
          <p>For clinic assistance, please speak with the Carewell front desk or your clinic administrator.</p>
        </div>
      </section>

      <footer className="site-footer">
        <a className="site-brand" href="/"><Logo size={32} /><span>Carewell</span></a>
        <span>© {new Date().getFullYear()} Carewell · Thoughtful tools for everyday care.</span>
      </footer>
    </main>
  )
}
