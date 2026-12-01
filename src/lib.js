// Dates and times are shown in Indian time, the same clock the database uses for queue_date.
export const todayIST = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) // 2026-12-01

export const fmtTime = (ts) =>
  ts
    ? new Date(ts).toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Kolkata',
      })
    : '—'

export const STATUS = { waiting: 'Waiting', called: 'With doctor', done: 'Done' }
