import { fmtTime, STATUS, initials } from './lib'
import { Icon } from './art.jsx'

// items: [label, value, icon, tone]
export function Stats({ items }) {
  return (
    <div className="stats">
      {items.map(([label, value, icon, tone]) => (
        <div className="stat" key={label}>
          <span className={`stat-i ${tone ?? ''}`}><Icon name={icon} /></span>
          <span className="stat-n">{value}</span>
          <span className="stat-l">{label}</span>
        </div>
      ))}
    </div>
  )
}

// Today's patients with the time of each step. Pass `doctors` to show a Doctor column (front desk).
export default function TodayList({ patients, doctors, empty = 'No patients registered today.' }) {
  const doctorName = (id) => doctors?.find((d) => d.id === id)?.name ?? ''
  return (
    <section className="card">
      <h2><Icon name="list" /> Today's patients</h2>
      {patients.length === 0 ? (
        <p className="muted">{empty}</p>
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
                  <td><span className="num">{p.queue_label}</span></td>
                  <td>
                    <span className="patient-cell">
                      <span className="avatar">{initials(p.name)}</span>
                      <span>{p.name}, {p.age}</span>
                    </span>
                  </td>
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
