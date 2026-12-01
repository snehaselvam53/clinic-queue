import { fmtTime, STATUS } from './lib'

export function Stats({ items }) {
  return (
    <div className="stats">
      {items.map(([label, value]) => (
        <div className="stat" key={label}>
          <span className="stat-n">{value}</span>
          <span className="stat-l">{label}</span>
        </div>
      ))}
    </div>
  )
}

// Today's patients with the time of each step. Pass `doctors` to show a Doctor column (front desk).
export default function TodayList({ patients, doctors }) {
  const doctorName = (id) => doctors?.find((d) => d.id === id)?.name ?? ''
  return (
    <section className="card">
      <h2>Today's patients</h2>
      {patients.length === 0 ? (
        <p className="muted">No patients registered today.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>No.</th><th>Patient</th><th>Mobile</th>
                {doctors && <th>Doctor</th>}
                <th>Status</th><th>Registered</th><th>Called</th><th>Done</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.queue_label}</strong></td>
                  <td>{p.name}, {p.age}</td>
                  <td>{p.mobile}</td>
                  {doctors && <td>{doctorName(p.doctor_id)}</td>}
                  <td><span className={`pill ${p.status}`}>{STATUS[p.status]}</span></td>
                  <td>{fmtTime(p.registered_at)}</td>
                  <td>{fmtTime(p.called_at)}</td>
                  <td>{fmtTime(p.done_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
