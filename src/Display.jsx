import { useState } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'

const TEXT = {
  en: { now: 'Now calling', next: 'Next', empty: 'No one waiting', lang: 'தமிழ்', title: 'Waiting room' },
  ta: { now: 'இப்போது அழைப்பு', next: 'அடுத்து', empty: 'யாரும் காத்திருக்கவில்லை', lang: 'English', title: 'காத்திருப்பு அறை' },
}

// Public screen: no sign-in. It reads the display_queue view, which holds numbers only.
export default function Display() {
  const [rows, setRows] = useState([])
  const [offline, setOffline] = useState(false)
  const [lang, setLang] = useState('en')
  const t = TEXT[lang]

  usePoll(async () => {
    const { data, error } = await supabase.from('display_queue').select('*').order('queue_no')
    if (error) { setOffline(true); return }
    setOffline(false)
    setRows(data)
  }, 3000)

  const doctors = [...new Map(rows.map((r) => [r.doctor_id, r.doctor_name])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))

  return (
    <main className="display">
      <header>
        <h1>{t.title}</h1>
        <button className="ghost light" onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}>{t.lang}</button>
      </header>
      {offline && <p className="reconnect">Reconnecting…</p>}
      <div className="panels">
        {doctors.map(([id, name]) => {
          const mine = rows.filter((r) => r.doctor_id === id && r.queue_label)
          const calling = mine.find((r) => r.status === 'called')
          const next = mine.filter((r) => r.status === 'waiting').slice(0, 3)
          return (
            <section className="panel" key={id}>
              <h2>{name}</h2>
              <p className="label">{t.now}</p>
              <p className="big">{calling ? calling.queue_label : '—'}</p>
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
    </main>
  )
}
