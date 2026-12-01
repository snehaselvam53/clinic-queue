import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'
import { todayIST } from './lib'
import TodayList, { Stats } from './TodayList'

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
      {me && <p className="muted">{me.name} · queue {me.code}</p>}
      <Stats items={[['Waiting', waiting.length], ['With you', current ? 1 : 0], ['Done', done.length]]} />

      <section className="card now-card">
        <h2>Now seeing</h2>
        {current ? (
          <>
            <p className="issued">{current.queue_label}</p>
            <p><strong>{current.name}</strong>, {current.age} · {current.mobile}</p>
          </>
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
        <h2>Waiting</h2>
        {waiting.length === 0 ? (
          <p className="muted">No one is waiting.</p>
        ) : (
          <ul className="chips">
            {waiting.map((p) => <li key={p.id}><strong>{p.queue_label}</strong> {p.name}</li>)}
          </ul>
        )}
      </section>

      <TodayList patients={[...patients].reverse()} />
    </>
  )
}
