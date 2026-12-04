import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'
import { Logo, Avatar, Icon } from './art.jsx'

const TEXT = {
  en: {
    now: 'Now calling', next: 'Up next', empty: 'No patients waiting', lang: 'தமிழ்', title: 'Waiting room',
    welcome: 'We are here to make your visit comfortable. Please watch the screen for your token number.',
    proceed: 'Please proceed to the consultation room', idle: 'Waiting for the next patient',
    foot: 'Please keep your token number ready. Patient names and personal details are never shown.',
  },
  ta: {
    now: 'இப்போது அழைப்பு', next: 'அடுத்து', empty: 'யாரும் காத்திருக்கவில்லை', lang: 'English', title: 'காத்திருப்பு அறை',
    welcome: 'உங்கள் வருகையை வசதியாக்க நாங்கள் இருக்கிறோம். உங்கள் டோக்கன் எண்ணுக்காகத் திரையைப் பாருங்கள்.',
    proceed: 'ஆலோசனை அறைக்குச் செல்லவும்', idle: 'அடுத்த நோயாளிக்காகக் காத்திருக்கிறது',
    foot: 'உங்கள் டோக்கன் எண்ணைத் தயாராக வைத்திருக்கவும். நோயாளிகளின் பெயர்கள் இங்கு காட்டப்படாது.',
  },
}
const TIPS = [
  'Stay hydrated throughout the day.',
  'Keep your medical records ready for your consultation.',
  'Please tell the front desk if your contact details change.',
  'A little movement every day supports better health.',
]
const LOOKS = [
  { hair: '#2b2b2b', skin: '#e9b98f' },
  { hair: '#5b3a24', skin: '#c98f66' },
  { hair: '#1f1f1f', skin: '#a8714b' },
]

// Public screen: no sign-in. It reads the display_queue view, which holds numbers only.
export default function Display() {
  const [rows, setRows] = useState([])
  const [offline, setOffline] = useState(false)
  const [lang, setLang] = useState('en')
  const [clock, setClock] = useState('')
  const [tip, setTip] = useState(0)
  const t = TEXT[lang]

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    const id = setInterval(() => setTip((i) => (i + 1) % TIPS.length), 12000)
    return () => clearInterval(id)
  }, [])

  usePoll(async () => {
    const { data, error } = await supabase.from('display_queue').select('*').order('queue_no')
    if (error) { setOffline(true); return }
    setOffline(false)
    setRows(data ?? [])
  }, 3000)

  const doctors = [...new Map(rows.map((r) => [r.doctor_id, r.doctor_name])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))
  const waitingCount = rows.filter((r) => r.status === 'waiting').length

  return (
    <main className="public-display" lang={lang}>
      <header className="pd-head">
        <a className="pd-brand" href="/"><Logo size={52} /><div><b>Carewell</b><span>HEALTHCARE &amp; WELLNESS</span></div></a>
        <div className="pd-right">
          <span className="pd-live"><i /> LIVE QUEUE UPDATES</span>
          <strong className="pd-clock">{clock}</strong>
          <button className="ghost light" onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}>{t.lang}</button>
        </div>
      </header>

      <section className="pd-welcome">
        <div>
          <span className="pd-kicker">WELCOME TO CAREWELL</span>
          <h1>{t.title}</h1>
          <p>{t.welcome}</p>
        </div>
        <div className="pd-welcome-art"><Icon name="heart" size={64} /><b>Your health<br />comes first.</b></div>
      </section>

      {offline && <p className="reconnect">Connection interrupted. Reconnecting…</p>}

      <section className="pd-stats">
        <article><span className="pd-icon"><Icon name="clock" /></span><div><small>PATIENTS WAITING</small><b>{waitingCount}</b></div></article>
        <article><span className="pd-icon"><Icon name="steth" /></span><div><small>DOCTORS ON QUEUE</small><b>{doctors.length}</b></div></article>
        <article><span className="pd-icon"><Icon name="refresh" /></span><div><small>STATUS</small><b className="pd-ok">Live</b></div></article>
      </section>

      <section>
        <div className="pd-title">
          <div><span className="pd-kicker dark">LIVE QUEUE</span><h2>Doctor updates</h2></div>
          <span className="pd-updated"><i /> Refreshes every 3 seconds</span>
        </div>
        {doctors.length ? (
          <div className="pd-grid">
            {doctors.map(([id, name], i) => {
              const mine = rows.filter((r) => r.doctor_id === id && r.queue_label)
              const calling = mine.find((r) => r.status === 'called')
              const next = mine.filter((r) => r.status === 'waiting').slice(0, 3)
              return (
                <article className="pd-card" key={id}>
                  <div className="pd-doc">
                    <Avatar size={54} bg="#e5f2ef" {...LOOKS[i % LOOKS.length]} label={name} />
                    <div><small>CONSULTING DOCTOR</small><h3>{name}</h3></div>
                    <span className="pd-badge">ON QUEUE</span>
                  </div>
                  <div className="pd-now">
                    <small>{t.now.toUpperCase()}</small>
                    <strong className={calling ? 'live' : ''}>{calling ? calling.queue_label : '—'}</strong>
                    <span>{calling ? t.proceed : t.idle}</span>
                  </div>
                  <div className="pd-next">
                    <small>{t.next.toUpperCase()}</small>
                    {next.length ? <div>{next.map((r) => <b key={r.queue_label}>{r.queue_label}</b>)}</div> : <span>{t.empty}</span>}
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="pd-empty">Queue information will appear here when doctors are available.</div>
        )}
      </section>

      <section className="pd-bottom">
        <article className="pd-tip">
          <span className="pd-kicker dark">CAREWELL HEALTH TIP</span>
          <div className="pd-tip-row"><span className="pd-icon"><Icon name="heart" /></span><div><h3>A small reminder for your wellbeing</h3><p>{TIPS[tip]}</p></div></div>
        </article>
        <article className="pd-help">
          <span className="pd-kicker dark">NEED ASSISTANCE?</span>
          <h3>Our team is happy to help.</h3>
          <p>Please visit the front desk if you need help with your appointment or token.</p>
        </article>
      </section>

      <footer className="pd-footer">
        <span>© {new Date().getFullYear()} Carewell Healthcare</span>
        <span>{t.foot}</span>
        <b>CARE WITH CONFIDENCE</b>
      </footer>
    </main>
  )
}
