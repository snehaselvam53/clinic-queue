import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { usePoll } from './usePoll'
import { todayIST } from './lib'
import TodayList, { Stats } from './TodayList'

export default function Desk() {
  const [doctors, setDoctors] = useState([])
  const [patients, setPatients] = useState([])
  const [form, setForm] = useState({ name: '', age: '', mobile: '', doctor: '' })
  const [issued, setIssued] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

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
    setIssued({ label: data.queue_label, doctor: doctors.find((d) => d.id === data.doctor_id)?.name })
    setForm({ ...form, name: '', age: '', mobile: '' })
    load()
  }

  const count = (s) => patients.filter((p) => p.status === s).length

  return (
    <>
      <Stats items={[['Waiting', count('waiting')], ['With doctor', count('called')], ['Done', count('done')], ['Today', patients.length]]} />

      <div className="two">
        <section className="card">
          <h2>Register a patient</h2>
          <form onSubmit={register}>
            <label>Name
              <input value={form.name} onChange={set('name')} required maxLength={80} />
            </label>
            <div className="row">
              <label>Age
                <input type="number" min="0" max="120" value={form.age} onChange={set('age')} required />
              </label>
              <label>Mobile
                <input inputMode="numeric" pattern="[0-9]{10}" title="10 digits" value={form.mobile} onChange={set('mobile')} required />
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

        <section className="card issued-card" aria-live="polite">
          <h2>Queue number</h2>
          {issued ? (
            <>
              <p className="issued">{issued.label}</p>
              <p>Give this number to the patient. Doctor: <strong>{issued.doctor}</strong></p>
            </>
          ) : (
            <p className="muted">The next number appears here after you register a patient.</p>
          )}
        </section>
      </div>

      <TodayList patients={patients} doctors={doctors} />
    </>
  )
}
