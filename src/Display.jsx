
import { useEffect, useState, useRef } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'
import { Logo, Avatar } from './art.jsx'

const TEXT = {
  en: {
    now: 'Now calling',
    next: 'Next',
    empty: 'No one waiting',
    lang: 'தமிழ்',
    title: 'Waiting room',
    foot: 'Please keep your token number ready. Names are never shown on this screen.',
    voiceOn: 'Enable Voice',
    voiceOff: 'Voice On',
  },
  ta: {
    now: 'இப்போது அழைப்பு',
    next: 'அடுத்து',
    empty: 'யாரும் காத்திருக்கவில்லை',
    lang: 'English',
    title: 'காத்திருப்பு அறை',
    foot: 'உங்கள் டோக்கன் எண்ணைத் தயாராக வைத்திருக்கவும். இந்தத் திரையில் பெயர்கள் காட்டப்படாது.',
    voiceOn: 'குரலை இயக்கு',
    voiceOff: 'குரல் இயக்கத்தில் உள்ளது',
  },
}

const LOOKS = [
  { hair: '#2b2b2b', skin: '#e9b98f' },
  { hair: '#5b3a24', skin: '#c98f66' },
  { hair: '#1f1f1f', skin: '#a8714b' },
]

export default function Display() {
  const [rows, setRows] = useState([])
  const [offline, setOffline] = useState(false)
  const [lang, setLang] = useState('en')
  const [clock, setClock] = useState('')
  const [voiceEnabled, setVoiceEnabled] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const previousCallsRef = useRef(null)
  const t = TEXT[lang]

  useEffect(() => {
    const tick = () => setClock(
      new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      })
    )

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  usePoll(async () => {
    const { data, error } = await supabase
      .from('display_queue')
      .select('*')
      .order('queue_no')

    if (error) {
      setOffline(true)
      return
    }

    setOffline(false)
    setRows(data || [])
    setLoaded(true)
  }, 3000)

  useEffect(() => {
    if (!loaded) return

    const currentCalls = new Map(
      rows
        .filter((r) => r.status === 'called' && r.queue_label)
        .map((r) => [r.doctor_id, { label: r.queue_label, name: r.doctor_name }])
    )

    if (previousCallsRef.current === null) {
      previousCallsRef.current = currentCalls
      return
    }

    currentCalls.forEach((call, doctorId) => {
      const previous = previousCallsRef.current.get(doctorId)

      if (previous?.label === call.label || !voiceEnabled) return

      if (!('speechSynthesis' in window)) return

      const doctorName = String(call.name || '').replace(/^(Dr\.?|Doctor)\s*/i, '').trim()

      const message = lang === 'ta'
        ? `டோக்கன் ${call.label}. தயவுசெய்து டாக்டர் ${doctorName} அவர்களை அணுகவும்.`
        : `Attention please. Token ${call.label}. Please proceed to Dr. ${doctorName}.`

      const voices = window.speechSynthesis.getVoices()
      const selectedVoice = voices.find((voice) =>
        lang === 'ta'
          ? voice.lang.toLowerCase().startsWith('ta')
          : voice.lang.toLowerCase().startsWith('en-in')
      )

      const utterance = new SpeechSynthesisUtterance(message)
      utterance.lang = lang === 'ta' ? 'ta-IN' : 'en-IN'
      utterance.rate = 0.85
      utterance.pitch = 1
      utterance.volume = 1

      if (selectedVoice) utterance.voice = selectedVoice

      window.speechSynthesis.speak(utterance)
    })

    previousCallsRef.current = currentCalls
  }, [rows, loaded, voiceEnabled, lang])

  const doctors = [...new Map(
    rows.map((r) => [r.doctor_id, r.doctor_name])
  ).entries()].sort((a, b) => a[1].localeCompare(b[1]))

  const toggleVoice = () => {
    if (!('speechSynthesis' in window)) {
      alert('Voice announcements are not supported in this browser.')
      return
    }

    if (voiceEnabled) {
      window.speechSynthesis.cancel()
      setVoiceEnabled(false)
    } else {
      window.speechSynthesis.resume()
      setVoiceEnabled(true)
    }
  }

  const changeLanguage = () => {
    window.speechSynthesis?.cancel()
    setLang((current) => current === 'en' ? 'ta' : 'en')
  }

  return (
    <main className="display" lang={lang}>
      <header className="d-head">
        <div className="d-brand">
          <Logo size={48} />
          <h1>{t.title}</h1>
        </div>

        <div className="d-right">
          <span className="d-clock">{clock}</span>

          <button
            className="ghost light"
            onClick={toggleVoice}
          >
            {voiceEnabled ? t.voiceOff : t.voiceOn}
          </button>

          <button
            className="ghost light"
            onClick={changeLanguage}
          >
            {t.lang}
          </button>
        </div>
      </header>

      {offline && <p className="reconnect">Reconnecting…</p>}

      <div className="panels">
        {doctors.map(([id, name], i) => {
          const mine = rows.filter(
            (r) => r.doctor_id === id && r.queue_label
          )

          const calling = mine.find((r) => r.status === 'called')

          const next = mine
            .filter((r) => r.status === 'waiting')
            .slice(0, 3)

          return (
            <section className="panel" key={id}>
              <div className="panel-head">
                <Avatar
                  size={64}
                  bg="#ffffff26"
                  {...LOOKS[i % LOOKS.length]}
                  label={name}
                />
                <h2>{name}</h2>
              </div>

              <p className="label">{t.now}</p>

              <p className={`big ${calling ? 'live' : ''}`}>
                {calling ? calling.queue_label : '—'}
              </p>

              <p className="label">{t.next}</p>

              {next.length ? (
                <ul>
                  {next.map((r) => (
                    <li key={r.queue_label}>{r.queue_label}</li>
                  ))}
                </ul>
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
