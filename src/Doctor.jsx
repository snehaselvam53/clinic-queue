import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { usePoll, useNow } from './usePoll'
import { todayIST, initials, mins, avg, fmtMins } from './lib'
import TodayList from './TodayList'
import Layout, { Kpi } from './Layout.jsx'
import { Avatar, Icon } from './art.jsx'

const NAV = [
  { id: 'dash', label: 'My queue', icon: 'steth' },
  { id: 'history', label: "Today's patients", icon: 'list' },
]
const LOOKS = {
  A: { hair: '#2b2b2b', skin: '#e9b98f' },
  B: { hair: '#5b3a24', skin: '#c98f66' },
}

export default function Doctor({ userId, email, onSignOut }) {
  const [tab, setTab] = useState('dash')
  const [me, setMe] = useState(null)
  const [patients, setPatients] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')
  const now = useNow(15000)
  const nowISO = new Date(now).toISOString()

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
  const avgConsult = avg(done.map((p) => mins(p.called_at, p.done_at)))
  const avgWait = avg(patients.map((p) => mins(p.registered_at, p.called_at)))
  const look = LOOKS[me?.code] ?? LOOKS.A
  const shown = patients.filter((p) => !q || `${p.name} ${p.mobile} ${p.queue_label}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <Layout nav={NAV} active={tab} onNav={setTab} title={tab === 'dash' ? 'My queue' : "Today's patients"}
      person={me?.name ?? 'Doctor'} role={me ? `Queue ${me.code}` : email}
      avatar={<Avatar size={44} bg="#ffffff22" {...look} label={me?.name ?? 'Doctor'} />}
      onSignOut={onSignOut}>

      {tab === 'dash' && (
        <>
          <section className={`hero doc-${me?.code ?? 'A'}`}>
            <div>
              <p className="label light">Now seeing</p>
              {current ? (
                <>
                  <p className="issued">{current.queue_label}</p>
                  <div className="patient-cell big-patient">
                    <span className="avatar lg">{initials(current.name)}</span>
                    <span>
                      <strong>{current.name}</strong>, {current.age}<br />
                      <span className="soft">{current.mobile} · in the room for {fmtMins(mins(current.called_at, nowISO))}</span>
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <p className="idle-big">Ready for the next patient</p>
                  <p className="soft">{waiting.length ? `${waiting.length} waiting` : 'No one is waiting'}</p>
                </>
              )}
              {error && <p className="error light" role="alert">{error}</p>}
            </div>
            <div className="hero-actions">
              <button className="call" onClick={() => act('call_next')} disabled={busy || !!current || waiting.length === 0}>
                <Icon name="arrow" size={20} /> Call next
              </button>
              <button className="finish" onClick={() => act('mark_done')} disabled={busy || !current}>
                <Icon name="check" size={20} /> Done
              </button>
            </div>
          </section>

          <div className="kpis">
            <Kpi icon="clock" tone="amber" label="Waiting" value={waiting.length} sub="in your queue" />
            <Kpi icon="check" tone="green" label="Seen today" value={done.length} sub={`${patients.length} registered`} />
            <Kpi icon="steth" tone="teal" label="Avg consultation" value={fmtMins(avgConsult)} sub="call to done" />
            <Kpi icon="activity" tone="grey" label="Avg wait" value={fmtMins(avgWait)} sub="registration to call" />
          </div>

          <section className="card">
            <h2><Icon name="clock" /> Up next</h2>
            {waiting.length === 0 ? <p className="muted">No one is waiting.</p> : (
              <ul className="queue-list">
                {waiting.map((p, i) => (
                  <li key={p.id} className={i === 0 ? 'first' : ''}>
                    <span className="num">{p.queue_label}</span>
                    <span className="avatar">{initials(p.name)}</span>
                    <span>{p.name}, {p.age}</span>
                    {i === 0 && <span className="tag">Next up</span>}
                    <span className="muted push">waiting {fmtMins(mins(p.registered_at, nowISO))}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {tab === 'history' && (
        <>
          <label className="search">
            <Icon name="search" size={18} />
            <input placeholder="Search name, mobile or number" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <TodayList patients={[...shown].reverse()} empty="No patients match." />
        </>
      )}
    </Layout>
  )
}
