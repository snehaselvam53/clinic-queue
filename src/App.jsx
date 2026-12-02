import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import Login from './Login.jsx'
import Desk from './Desk.jsx'
import Doctor from './Doctor.jsx'
import Display from './Display.jsx'
import { Logo, Icon } from './art.jsx'

function Shell({ title, onSignOut, extra, children }) {
  return (
    <>
      <header className="bar">
        <span className="bar-left">
          <Logo size={34} />
          <strong className="bar-name">Clinic Queue</strong>
          <span className="role-chip">{title}</span>
        </span>
        <span className="bar-right">
          {extra}
          <button className="ghost" onClick={onSignOut}><Icon name="logout" size={18} /> Sign out</button>
        </span>
      </header>
      <main className="page">{children}</main>
    </>
  )
}

function Staff() {
  const [session, setSession] = useState(null)
  const [role, setRole] = useState(null) // null = loading, 'none' = signed in without a role
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // The role comes from the profiles table. The database only returns the signed-in person's own row.
  useEffect(() => {
    if (!session) { setRole(null); return }
    supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle()
      .then(({ data }) => setRole(data?.role ?? 'none'))
  }, [session])

  const signOut = () => supabase.auth.signOut()

  if (!ready) return <p className="page">Loading…</p>
  if (!session) return <Login />
  if (role === null) return <p className="page">Loading…</p>

  if (role === 'desk')
    return (
      <Shell title="Front desk" onSignOut={signOut}
        extra={<a className="pill-link" href="/display" target="_blank" rel="noreferrer"><Icon name="monitor" size={18} /> Waiting-room screen</a>}>
        <Desk />
      </Shell>
    )
  if (role === 'doctor')
    return <Shell title="Doctor" onSignOut={signOut}><Doctor userId={session.user.id} /></Shell>

  return (
    <Shell title="No access" onSignOut={signOut}>
      <p>This account has no role yet. Ask the clinic admin to add it.</p>
    </Shell>
  )
}

// /display is public (no sign-in); everything else is for signed-in staff.
export default function App() {
  return window.location.pathname.startsWith('/display') ? <Display /> : <Staff />
}
