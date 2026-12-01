import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import Login from './Login.jsx'

// Shell for a signed-in person. The Desk and Doctor screens replace the placeholders next.
function Shell({ title, onSignOut, children }) {
  return (
    <>
      <header className="bar">
        <strong>{title}</strong>
        <button className="ghost" onClick={onSignOut}>Sign out</button>
      </header>
      <main className="page">{children}</main>
    </>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  const [role, setRole] = useState(null) // null = still loading, 'none' = signed in but no role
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
    return <Shell title="Front desk" onSignOut={signOut}><p>Patient registration comes next.</p></Shell>
  if (role === 'doctor')
    return <Shell title="Doctor" onSignOut={signOut}><p>Your queue comes next.</p></Shell>

  return (
    <Shell title="No access" onSignOut={signOut}>
      <p>This account has no role yet. Ask the clinic admin to add it.</p>
    </Shell>
  )
}
