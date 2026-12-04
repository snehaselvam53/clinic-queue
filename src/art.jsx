// All pictures are drawn here as SVG, so there are no image files to download or lose.

export function Logo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#12343b" stroke="#ffffff33" />
      <path d="M17 9h6v8h8v6h-8v8h-6v-8H9v-6h8z" fill="#fbfcfb" />
      <circle cx="31" cy="9" r="4" fill="#e8a33d" />
    </svg>
  )
}

const PATHS = {
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16.2 9.5" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 3-6 6.5-6s6.5 2.4 6.5 6" /><circle cx="17" cy="9" r="2.5" /><path d="M17 14c2.5 0 4.5 1.8 4.5 4.5" /></>,
  steth: <><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-2" /><circle cx="20" cy="11" r="2" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  monitor: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  userplus: <><circle cx="10" cy="8" r="4" /><path d="M2.5 20c0-3.6 3.4-6 7.5-6" /><path d="M19 8v6M16 11h6" /></>,
  logout: <><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" /><path d="M15 8l4 4-4 4M19 12H9" /></>,
  list: <><path d="M8 6h12M8 12h12M8 18h12" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></>,
  printer: <><path d="M7 9V3h10v6" /><rect x="4" y="9" width="16" height="8" rx="2" /><path d="M7 14h10v7H7z" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  bars: <><path d="M4 20V11M10 20V4M16 20v-6M22 20H2" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  heart: <><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  phone: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14-4M4 13a8 8 0 0 0 14 4" /><path d="M20 4v5h-5M4 20v-5h5" /></>,
  ticket: <><path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4v0a2 2 0 0 0 0-4V6H3z" /><path d="M14 6v12" strokeDasharray="2 2" /></>,
}

export function Icon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[name]}</svg>
  )
}

// A friendly doctor or front-desk person. Change the colours to tell people apart.
export function Avatar({ coat = '#ffffff', hair = '#2b2b2b', skin = '#e9b98f', bg = '#dcefe9', size = 72, label = 'Doctor' }) {
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} role="img" aria-label={label}>
      <circle cx="40" cy="40" r="40" fill={bg} />
      <path d="M12 66Q16 50 40 49Q64 50 68 66A40 40 0 0 1 12 66Z" fill={coat} />
      <path d="M40 50v28" stroke="#c3d6d0" strokeWidth="1.5" />
      <rect x="35" y="41" width="10" height="10" rx="3" fill={skin} />
      <circle cx="40" cy="32" r="12" fill={skin} />
      <path d="M28 31a12 12 0 0 1 24 0c-4-5-9-6-12-6s-8 1-12 6z" fill={hair} />
      <path d="M31 52v8a6 6 0 0 0 12 0v-3" fill="none" stroke="#12343b" strokeWidth="2" strokeLinecap="round" />
      <circle cx="46" cy="55" r="2.6" fill="#e8a33d" />
    </svg>
  )
}

// Waiting room picture for the sign-in page.
export function ClinicScene() {
  const patients = [
    { x: 300, body: '#e8a33d', skin: '#c98f66' },
    { x: 360, body: '#8ec5b5', skin: '#e9b98f' },
    { x: 420, body: '#dcefe9', skin: '#a8714b' },
  ]
  return (
    <svg className="scene" viewBox="0 0 480 380" role="img" aria-label="A clinic waiting room with a screen showing queue numbers">
      <rect x="70" y="24" width="340" height="124" rx="16" fill="#fbfcfb" />
      <text x="96" y="58" fontSize="16" fill="#12343b" fontWeight="700">Now calling</text>
      <text x="96" y="122" fontSize="64" fill="#e8a33d" fontWeight="700">A012</text>
      <text x="290" y="58" fontSize="16" fill="#12343b" fontWeight="700">Next</text>
      <text x="290" y="92" fontSize="26" fill="#12343b" fontWeight="700">A013</text>
      <text x="290" y="126" fontSize="26" fill="#12343b" fontWeight="700">A014</text>
      <rect x="0" y="300" width="480" height="80" fill="#0d272c" />
      <rect x="40" y="238" width="180" height="66" rx="8" fill="#dcefe9" />
      <rect x="40" y="238" width="180" height="14" rx="7" fill="#c3d6d0" />
      <circle cx="130" cy="192" r="20" fill="#e9b98f" />
      <path d="M102 238a28 28 0 0 1 56 0z" fill="#e8a33d" />
      <path d="M112 186a18 18 0 0 1 36 0c-5-6-11-8-18-8s-13 2-18 8z" fill="#2b2b2b" />
      <rect x="236" y="262" width="28" height="38" rx="6" fill="#c3d6d0" />
      <path d="M250 262c-20-20-13-46 0-54 13 8 20 34 0 54z" fill="#2c7a5b" />
      {patients.map((p) => (
        <g key={p.x}>
          <rect x={p.x - 26} y="276" width="52" height="14" rx="6" fill="#c3d6d0" />
          <rect x={p.x - 2} y="290" width="4" height="14" fill="#c3d6d0" />
          <rect x={p.x - 17} y="246" width="34" height="34" rx="12" fill={p.body} />
          <circle cx={p.x} cy="230" r="15" fill={p.skin} />
          <path d={`M${p.x - 15} 228a15 15 0 0 1 30 0c-4-6-9-7-15-7s-11 1-15 7z`} fill="#2b2b2b" />
        </g>
      ))}
    </svg>
  )
}

// A paper token, like the slip the clinic hands out today.
export function Ticket({ label, doctor, time }) {
  return (
    <div className="ticket">
      <p className="ticket-brand"><Logo size={22} /> Carewell</p>
      <p className="ticket-l">Your queue number</p>
      <p className="issued">{label}</p>
      <div className="cut" aria-hidden="true" />
      <p className="ticket-doc">{doctor}</p>
      <p className="muted">{time}</p>
    </div>
  )
}
