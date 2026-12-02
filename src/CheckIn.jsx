
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { Logo } from './art.jsx'

export default function CheckIn() {
  const [doctors, setDoctors] = useState([])
  const [form, setForm] = useState({
    name: '',
    age: '',
    mobile: '',
    doctor: '',
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [token, setToken] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDoctors() {
      const { data, error } = await supabase.functions.invoke(
        'public-checkin',
        { method: 'GET' }
      )

      if (error) {
        setError('Unable to load doctors. Please refresh.')
      } else {
        setDoctors(data?.doctors || [])
      }

      setLoading(false)
    }

    loadDoctors()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim() || !form.age || !form.mobile || !form.doctor) {
      setError('Please fill in all fields.')
      return
    }

    if (!/^[0-9]{10}$/.test(form.mobile)) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }

    setSubmitting(true)

    const { data, error } = await supabase.functions.invoke(
      'public-checkin',
      {
        body: {
          name: form.name,
          age: Number(form.age),
          mobile: form.mobile,
          doctor: form.doctor,
        },
      }
    )

    setSubmitting(false)

    if (error) {
      setError('Registration failed. Please try again.')
      return
    }

    if (!data?.success) {
      setError(data?.error || 'Registration failed.')
      return
    }

    setToken(data.token)
  }

  const resetForm = () => {
    setToken('')
    setError('')
    setForm({ name: '', age: '', mobile: '', doctor: '' })
  }

  return (
    <main className="checkin-page">
      <header className="checkin-header">
        <a href="/" className="checkin-brand">
          <Logo size={36} />
          <span>CareWell</span>
        </a>
        <span className="checkin-status">
          <span className="checkin-live-dot" />
          Patient Registration
        </span>
      </header>

      <section className="checkin-main">
        <div className="checkin-intro">
          <span className="checkin-eyebrow">WELCOME TO CAREWELL</span>
          <h1>Your health matters.<br />Your time matters too.</h1>
          <p>Register for your consultation and receive your queue token without waiting at the reception desk.</p>
          <div className="checkin-benefit">
            <span>✓</span> Simple registration
            <span>✓</span> Live queue updates
            <span>✓</span> Easy check-in
          </div>
        </div>

        <div className="checkin-card">
          {token ? (
            <div className="checkin-success">
              <div className="checkin-success-icon">✓</div>
              <span className="checkin-eyebrow">REGISTRATION COMPLETE</span>
              <h2>You are checked in!</h2>
              <p>Your queue token is</p>
              <div className="checkin-token">{token}</div>
              <p className="checkin-success-note">Please keep your token ready and wait for your turn.</p>
              <button className="checkin-submit" onClick={resetForm}>
                Register Another Patient
              </button>
              <a className="checkin-home" href="/">Back to Home</a>
            </div>
          ) : (
            <>
              <div className="checkin-card-heading">
                <div>
                  <span className="checkin-eyebrow">PATIENT PORTAL</span>
                  <h2>Patient Check-in</h2>
                  <p>Enter your details to get your queue token.</p>
                </div>
                <div className="checkin-card-icon">✚</div>
              </div>

              {loading ? (
                <div className="checkin-loading">Loading available doctors...</div>
              ) : (
                <form className="checkin-form" onSubmit={handleSubmit}>
                  <label>
                    Patient Name
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      maxLength={80}
                      required
                    />
                  </label>

                  <div className="checkin-form-row">
                    <label>
                      Age
                      <input
                        name="age"
                        type="number"
                        min="0"
                        max="120"
                        value={form.age}
                        onChange={handleChange}
                        placeholder="Your age"
                        required
                      />
                    </label>

                    <label>
                      Mobile Number
                      <input
                        name="mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={form.mobile}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '').slice(0, 10)
                          setForm({ ...form, mobile: value })
                        }}
                        placeholder="10-digit number"
                        required
                      />
                    </label>
                  </div>

                  <label>
                    Select Doctor
                    <select
                      name="doctor"
                      value={form.doctor}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Choose your doctor</option>
                      {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                          {doctor.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  {error && <p className="checkin-error" role="alert">{error}</p>}

                  {!doctors.length && (
                    <p className="checkin-error">No doctors available. Please contact the reception desk.</p>
                  )}

                  <button
                    type="submit"
                    className="checkin-submit"
                    disabled={loading || submitting || doctors.length === 0}
                  >
                    {submitting ? 'Registering...' : 'Get My Queue Token →'}
                  </button>

                  <p className="checkin-privacy">Your details are used only for clinic registration.</p>
                </form>
              )}
            </>
          )}
        </div>
      </section>

      <footer className="checkin-footer">
        <span>CareWell Hospital</span>
        <span>Thank you for choosing us.</span>
      </footer>
    </main>
  )
}
