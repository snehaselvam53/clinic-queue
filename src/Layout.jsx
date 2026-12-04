import { useNow } from './usePoll'
import { Logo, Icon } from './art.jsx'
import { longDate } from './lib'

export function Kpi({ icon, tone, label, value, sub }) {
  return (
    <div className="kpi">
      <span className={`stat-i ${tone}`}><Icon name={icon} /></span>
      <div>
        <p className="kpi-l">{label}</p>
        <p className="kpi-n">{value}</p>
        {sub && <p className="kpi-s">{sub}</p>}
      </div>
    </div>
  )
}

// Sidebar, top bar and content area shared by the front desk and the doctors.
export default function Layout({ nav, active, onNav, person, role, avatar, onSignOut, title, action, children }) {
  const now = useNow(20000)
  const time = new Date(now).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })
  return (
    <div className="app">
      <aside className="side">
        <a className="brand" href="/"><Logo size={36} /><span>Carewell</span></a>
        <nav className="nav" aria-label="Main">
          {nav.map((n) => (
            <button key={n.id} aria-current={active === n.id ? 'page' : undefined} onClick={() => onNav(n.id)}>
              <Icon name={n.icon} size={20} /> {n.label}
            </button>
          ))}
          <a className="nav-link" href="/display" target="_blank" rel="noreferrer">
            <Icon name="monitor" size={20} /> Waiting room
          </a>
        </nav>
        <div className="side-user">
          {avatar}
          <div><strong>{person}</strong><span>{role}</span></div>
        </div>
        <button className="signout" onClick={onSignOut}><Icon name="logout" size={18} /> Sign out</button>
      </aside>
      <div className="main">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            <p className="muted date-line"><Icon name="calendar" size={16} /> {longDate()} · {time}</p>
          </div>
          {action}
        </header>
        {children}
      </div>
    </div>
  )
}
