import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'
import { todayIST, fmtTime, fmtHM, fmtMins, mins, avg, hourOf, hourLabel, greeting } from './lib'
import TodayList from './TodayList'
import Layout, { Kpi } from './Layout.jsx'
import { Avatar, Icon, Ticket } from './art.jsx'

const NAV = [
  { id: 'dash', label: 'Dashboard', icon: 'grid' },
  { id: 'register', label: 'Register patient', icon: 'userplus' },
  { id: 'patients', label: "Today's patients", icon: 'list' },
]
const LOOKS = {
  A: { hair: '#2b2b2b', skin: '#e9b98f' },
  B: { hair: '#5b3a24', skin: '#c98f66' },
}

export default function Desk({ email, onSignOut }) {
  const [tab, setTab] = useState('dash')
  const [doctors, setDoctors] = useState([])
  const [patients, setPatients] = useState([])
  const [form, setForm] = useState({ name: '', age: '', mobile: '', doctor: '' })
  const [issued, setIssued] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [docFilter, setDocFilter] = useState('all')

  const load = async () => {
    const { data } = await supabase
      .from('patients').select('*')
      .eq('queue_date', todayIST())
      .order('registered_at', { ascending: false })
    if (data) setPatients(data)
  }
  usePoll(load, 5000)

  useEffect(() => {
    supabase.from('doctors').select('id,name,code').order('code').then(({ data }) => {
      setDoctors(data ?? [])
      if (data?.length) setForm((f) => ({ ...f, doctor: data[0].id }))
    })
  }, [])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function register(e) {
    e.preventDefault()
    setBusy(true); setError(''); setIssued(null)
    // The database issues the number. Nothing here lets the desk type one.
    const { data, error } = await supabase.rpc('register_patient', {
      p_name: form.name.trim(),
      p_age: Number(form.age),
      p_mobile: form.mobile.trim(),
      p_doctor: form.doctor,
    })
    setBusy(false)
    if (error) { setError(error.message); return }
    setIssued({
      label: data.queue_label,
      doctor: doctors.find((d) => d.id === data.doctor_id)?.name,
      time: fmtTime(data.registered_at),
    })
    setForm({ ...form, name: '', age: '', mobile: '' })
    load()
  }

  const by = (s) => patients.filter((p) => p.status === s)
  const waiting = by('waiting'), called = by('called'), done = by('done')
  const avgWait = avg(patients.map((p) => mins(p.registered_at, p.called_at)))
  const docName = (id) => doctors.find((d) => d.id === id)?.name ?? ''

  // patients registered in each hour
  const hourCounts = (() => {
    if (!patients.length) return []
    const hs = patients.map((p) => hourOf(p.registered_at))
    const lo = Math.min(...hs), hi = Math.max(...hs)
    return Array.from({ length: hi - lo + 1 }, (_, i) => ({ h: lo + i, n: hs.filter((x) => x === lo + i).length }))
  })()
  const maxN = Math.max(1, ...hourCounts.map((x) => x.n))

  // newest things that happened today
  const feed = patients
    .flatMap((p) => [
      { t: p.registered_at, kind: 'reg', text: `${p.queue_label} registered` },
      p.called_at && { t: p.called_at, kind: 'called', text: `${p.queue_label} called by ${docName(p.doctor_id)}` },
      p.done_at && { t: p.done_at, kind: 'done', text: `${p.queue_label} finished` },
    ])
    .filter(Boolean)
    .sort((a, b) => new Date(b.t) - new Date(a.t))
    .slice(0, 6)

  const shown = patients.filter((p) =>
    (status === 'all' || p.status === status) &&
    (docFilter === 'all' || p.doctor_id === docFilter) &&
    (!q || `${p.name} ${p.mobile} ${p.queue_label}`.toLowerCase().includes(q.toLowerCase())))

  const titles = { dash: 'Dashboard', register: 'Register patient', patients: "Today's patients" }
  const newBtn = tab === 'dash' && (
    <button onClick={() => setTab('register')}><Icon name="userplus" size={18} /> New patient</button>
  )

  return (
    <Layout nav={NAV} active={tab} onNav={setTab} title={titles[tab]} action={newBtn}
      person="Front desk" role={email}
      avatar={<Avatar coat="#e8a33d" hair="#4a2c1a" skin="#c98f66" bg="#ffffff22" size={44} label="Front desk" />}
      onSignOut={onSignOut}>

      {tab === 'dash' && (
        <>
          <section className="photo-banner">
            <p className="hello">{greeting()}</p>
            <h2>Today at Carewell</h2>
            <p>{patients.length} registered · {waiting.length} waiting · {done.length} seen</p>
          </section>

          <div className="kpis">
            <Kpi icon="clock" tone="amber" label="Waiting now" value={waiting.length} sub="across all queues" />
            <Kpi icon="steth" tone="teal" label="With doctors" value={called.length} sub={`${doctors.length} doctors`} />
            <Kpi icon="check" tone="green" label="Seen today" value={done.length} sub={`${patients.length} registered`} />
            <Kpi icon="activity" tone="grey" label="Average wait" value={fmtMins(avgWait)} sub="registration to call" />
          </div>

          <section>
            <h2 className="section-title">Doctors</h2>
            <div className="docs">
              {doctors.map((d) => {
                const mine = patients.filter((p) => p.doctor_id === d.id)
                const cur = mine.find((p) => p.status === 'called')
                const queue = mine.filter((p) => p.status === 'waiting').sort((a, b) => a.queue_no - b.queue_no)
                return (
                  <article className="card doc-card" key={d.id}>
                    <header className="doc-head">
                      <Avatar size={54} {...(LOOKS[d.code] ?? LOOKS.A)} label={d.name} />
                      <div>
                        <h3>{d.name}</h3>
                        <p className="muted">Queue {d.code} · {mine.filter((p) => p.status === 'done').length} seen</p>
                      </div>
                    </header>
                    <div className="doc-now">
                      <span className="label">Now calling</span>
                      {cur ? <span className="token dark">{cur.queue_label}</span> : <span className="idle">Idle</span>}
                    </div>
                    <div>
                      <span className="label">Waiting ({queue.length})</span>
                      {queue.length ? (
                        <ul className="chips">{queue.slice(0, 5).map((p) => <li key={p.id}>{p.queue_label}</li>)}</ul>
                      ) : <p className="muted">No one waiting</p>}
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          <div className="two">
            <section className="card">
              <h2><Icon name="bars" /> Patients registered per hour</h2>
              {hourCounts.length === 0 ? (
                <p className="muted">The chart fills in as patients register.</p>
              ) : (
                <div className="bars">
                  {hourCounts.map(({ h, n }) => (
                    <div className="bar-col" key={h}>
                      <span className="bar-n">{n}</span>
                      <span className="vbar" style={{ height: `${Math.max(0.3, (n / maxN) * 7.5)}rem` }} />
                      <span className="bar-l">{hourLabel(h)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section className="card">
              <h2><Icon name="activity" /> Recent activity</h2>
              {feed.length === 0 ? <p className="muted">Nothing yet today.</p> : (
                <ul className="feed">
                  {feed.map((e, i) => (
                    <li key={i}><span className={`dot ${e.kind}`} /><span>{e.text}</span><span className="muted">{fmtHM(e.t)}</span></li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      {tab === 'register' && (
        <>
          <div className="two">
            <section className="card">
              <h2><Icon name="userplus" /> Patient details</h2>
              <form onSubmit={register}>
                <label>Full name
                  <input value={form.name} onChange={set('name')} required maxLength={80} placeholder="e.g. Test Patient" />
                </label>
                <div className="row">
                  <label>Age
                    <input type="number" min="0" max="120" value={form.age} onChange={set('age')} required />
                  </label>
                  <label>Mobile
                    <input inputMode="numeric" pattern="[0-9]{10}" title="10 digits" value={form.mobile} onChange={set('mobile')} required placeholder="10 digits" />
                  </label>
                </div>
                <label>Doctor
                  <select value={form.doctor} onChange={set('doctor')} required>
                    {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </label>
                {error && <p className="error" role="alert">{error}</p>}
                <button disabled={busy || !form.doctor}>{busy ? 'Registering…' : 'Register and issue number'}</button>
              </form>
            </section>

            <div className="stack">
            <section className="card issued-card" aria-live="polite">
              <h2><Icon name="ticket" /> Queue token</h2>
              {issued ? (
                <>
                  <Ticket {...issued} />
                  <button className="ghost print" onClick={() => window.print()}><Icon name="printer" size={18} /> Print token</button>
                </>
              ) : (
                <p className="muted">The token appears here after you register a patient. The number is issued by the system.</p>
              )}
            </section>
            <section className="card tips-card">
              <h2><Icon name="heart" /> At the desk</h2>
              <ul className="check-list small">
                <li><Icon name="check" size={18} /><span>Ask for the name, age and a 10-digit mobile number.</span></li>
                <li><Icon name="check" size={18} /><span>Choose the doctor the patient came to see.</span></li>
                <li><Icon name="check" size={18} /><span>Hand over the printed token and point to the waiting-room screen.</span></li>
              </ul>
            </section>
            </div>
          </div>

          <section className="card">
            <h2><Icon name="list" /> Recently registered</h2>
            {patients.length === 0 ? <p className="muted">No one yet today.</p> : (
              <ul className="queue-list">
                {patients.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <span className="num">{p.queue_label}</span>
                    <span>{p.name}, {p.age}</span>
                    <span className="muted push">{docName(p.doctor_id)} · {fmtHM(p.registered_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {tab === 'patients' && (
        <>
          <div className="toolbar">
            <label className="search">
              <Icon name="search" size={18} />
              <input placeholder="Search name, mobile or number" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <div className="seg" role="group" aria-label="Status">
              {[['all', 'All'], ['waiting', 'Waiting'], ['called', 'With doctor'], ['done', 'Done']].map(([v, l]) => (
                <button key={v} aria-pressed={status === v} onClick={() => setStatus(v)}>{l}</button>
              ))}
            </div>
            <select className="select-sm" value={docFilter} onChange={(e) => setDocFilter(e.target.value)} aria-label="Doctor">
              <option value="all">All doctors</option>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <TodayList patients={shown} doctors={doctors} empty="No patients match." />
        </>
      )}
    </Layout>
  )
}
