import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'
import { todayIST, greeting, longDate, initials } from './lib'
import TodayList, { Stats } from './TodayList'
import { Avatar, Icon } from './art.jsx'

export default function Doctor({ userId }) {
  const [me, setMe] = useState(null)
  const [patients, setPatients] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.from('doctors').select('name,code').eq('user_id', userId).maybeSingle()
      .then(({ data }) => setMe(data))
  }, [userId])

  // The database returns only this doctor's patients (row-level security).
  const load = async () => {
    const { data } = await supabase
      .from('patients').select('*')
      .eq('queue_date', todayIST())
      .order('queue_no', { ascending: true })
    if (data) setPatients(data)
  }
  usePoll(load, 4000)

  async function act(fn) {
    setBusy(true); setError('')
    const { error } = await supabase.rpc(fn)
    if (error) setError(error.message)
    await load()
    setBusy(false)
  }

  const current = patients.find((p) => p.status === 'called')
  const waiting = patients.filter((p) => p.status === 'waiting')
  const done = patients.filter((p) => p.status === 'done')

  return (
    <>
      <section className="banner">
        <div>
          <p className="hello">{greeting()}</p>
          <h1>{me ? me.name : 'Doctor'}</h1>
          <p className="muted"><Icon name="calendar" size={16} /> {longDate()}{me && ` · queue ${me.code}`}</p>
        </div>
        <Avatar size={88} bg="#ffffff22" />
      </section>

      <Stats items={[
        ['Waiting', waiting.length, 'clock', 'amber'],
        ['With you', current ? 1 : 0, 'steth', 'teal'],
        ['Done', done.length, 'check', 'green'],
      ]} />

      <section className="card now-card">
        <h2><Icon name="steth" /> Now seeing</h2>
        {current ? (
          <div className="now">
            <p className="issued">{current.queue_label}</p>
            <div className="patient-cell big-patient">
              <span className="avatar lg">{initials(current.name)}</span>
              <span><strong>{current.name}</strong>, {current.age}<br /><span className="muted">{current.mobile}</span></span>
            </div>
          </div>
        ) : (
          <p className="muted">Nobody yet. Press Call next.</p>
        )}
        <div className="actions">
          <button onClick={() => act('call_next')} disabled={busy || !!current || waiting.length === 0}>Call next</button>
          <button className="ghost" onClick={() => act('mark_done')} disabled={busy || !current}>Done</button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </section>

      <section className="card">
        <h2><Icon name="clock" /> Waiting</h2>
        {waiting.length === 0 ? (
          <p className="muted">No one is waiting.</p>
        ) : (
          <ul className="queue-list">
            {waiting.map((p) => (
              <li key={p.id}>
                <span className="num">{p.queue_label}</span>
                <span className="avatar">{initials(p.name)}</span>
                <span>{p.name}, {p.age}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <TodayList patients={[...patients].reverse()} />
    </>
  )
}
