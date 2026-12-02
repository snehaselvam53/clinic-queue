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

export const greeting = () => {
  const h = Number(new Date().toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }))
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export const longDate = () =>
  new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' })

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

// Minutes between two timestamps (null when either is missing).
export const mins = (a, b) => (a && b ? (new Date(b) - new Date(a)) / 60000 : null)

export const avg = (list) => {
  const v = list.filter((x) => x != null)
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null
}

export const fmtMins = (m) => (m == null ? '—' : m < 1 ? '<1 min' : `${Math.round(m)} min`)

export const hourOf = (ts) =>
  Number(new Date(ts).toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })) % 24

export const hourLabel = (h) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`

export const fmtHM = (ts) =>
  ts ? new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) : '—'
