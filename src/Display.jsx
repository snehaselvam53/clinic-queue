import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'
import { Logo, Avatar } from './art.jsx'

const TEXT = {
  en: {
    now: 'Now calling', next: 'Next', empty: 'No one waiting', lang: 'தமிழ்', title: 'Waiting room',
    foot: 'Please keep your token number ready. Names are never shown on this screen.',
  },
  ta: {
    now: 'இப்போது அழைப்பு', next: 'அடுத்து', empty: 'யாரும் காத்திருக்கவில்லை', lang: 'English', title: 'காத்திருப்பு அறை',
    foot: 'உங்கள் டோக்கன் எண்ணைத் தயாராக வைத்திருக்கவும். இந்தத் திரையில் பெயர்கள் காட்டப்படாது.',
  },
}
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
  const t = TEXT[lang]

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  usePoll(async () => {
    const { data, error } = await supabase.from('display_queue').select('*').order('queue_no')
    if (error) { setOffline(true); return }
    setOffline(false)
    setRows(data)
  }, 3000)

  const doctors = [...new Map(rows.map((r) => [r.doctor_id, r.doctor_name])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))

  return (
    <main className="display" lang={lang}>
      <header className="d-head">
        <div className="d-brand"><Logo size={48} /><h1>{t.title}</h1></div>
        <div className="d-right">
          <span className="d-clock">{clock}</span>
          <button className="ghost light" onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}>{t.lang}</button>
        </div>
      </header>
      {offline && <p className="reconnect">Reconnecting…</p>}
      <div className="panels">
        {doctors.map(([id, name], i) => {
          const mine = rows.filter((r) => r.doctor_id === id && r.queue_label)
          const calling = mine.find((r) => r.status === 'called')
          const next = mine.filter((r) => r.status === 'waiting').slice(0, 3)
          return (
            <section className="panel" key={id}>
              <div className="panel-head">
                <Avatar size={64} bg="#ffffff26" {...LOOKS[i % LOOKS.length]} label={name} />
                <h2>{name}</h2>
              </div>
              <p className="label">{t.now}</p>
              <p className={`big ${calling ? 'live' : ''}`}>{calling ? calling.queue_label : '—'}</p>
              <p className="label">{t.next}</p>
              {next.length ? (
                <ul>{next.map((r) => <li key={r.queue_label}>{r.queue_label}</li>)}</ul>
              ) : (
                <p className="none">{t.empty}</p>
              )}
            </section>
          )
        })}
      </div>
      <footer className="d-foot">{t.foot}</footer>
    </main>
  )
}
