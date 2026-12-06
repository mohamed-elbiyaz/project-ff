import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Cross, Mail, Lock, ArrowRight, AlertTriangle } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      const role = user.role?.name
      if (role === 'admin') navigate('/admin')
      else if (role === 'doctor') navigate('/doctor')
      else if (role === 'homecare') navigate('/homecare')
      else if (role === 'laboratory') navigate('/lab')
      else navigate('/patient')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      {/* Left hero panel */}
      <div className="auth-hero">
        <div className="hero-content">
          <Link to="/" className="hero-brand" style={{ textDecoration: 'none', color: 'inherit' }}>
            <img
              src="https://rdvmedical.ma/assets/imgs/logo blue.png"
              alt="RendezMed"
              style={{ height: '44px', width: 'auto', objectFit: 'contain', filter: 'brightness(0) invert(1)' }}
            />
          </Link>
          <h2>Your health,<br/>our priority.</h2>
          <p>Connect with top doctors, book home‑care visits, and manage your lab tests — all in one place.</p>
          <div className="hero-stats">
            <div className="hero-stat"><strong>500+</strong><span>Doctors</span></div>
            <div className="hero-stat"><strong>12k+</strong><span>Patients</span></div>
            <div className="hero-stat"><strong>50+</strong><span>Labs</span></div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-header">
            <h1>Welcome back</h1>
            <p>Sign in to your RendezMed account</p>
          </div>

          {error && (
            <div className="alert alert-error">
              <AlertTriangle size={16} />{error}
            </div>
          )}

          <form onSubmit={submit}>
            <div className="field">
              <label>Email address</label>
              <div className="input-icon-wrap">
                <span className="icon"><Mail /></span>
                <input name="email" type="email" placeholder="you@example.com"
                  value={form.email} onChange={handle} required />
              </div>
            </div>
            <div className="field">
              <label>Password</label>
              <div className="input-icon-wrap">
                <span className="icon"><Lock /></span>
                <input name="password" type="password" placeholder="••••••••"
                  value={form.password} onChange={handle} required />
              </div>
            </div>
            <button className="btn-primary" disabled={loading}>
              {loading ? 'Signing in…' : <><span>Sign in</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="auth-footer">
            Don't have an account? <Link to="/register">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
