import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Cross, User, Mail, Phone, MapPin, Lock, ArrowRight, AlertTriangle, UserCheck, Stethoscope, Home, Microscope } from 'lucide-react'

const fields = [
  { name: 'name',                  label: 'Full Name / Clinic Name', type: 'text',     icon: User,    placeholder: 'John Doe / City Clinic' },
  { name: 'email',                 label: 'Email',                   type: 'email',    icon: Mail,    placeholder: 'you@example.com' },
  { name: 'phone',                 label: 'Phone',                   type: 'tel',      icon: Phone,   placeholder: '+213 600 000 000' },
  { name: 'address',               label: 'Address',                 type: 'text',     icon: MapPin,  placeholder: 'Algiers, Algeria' },
  { name: 'password',              label: 'Password',                type: 'password', icon: Lock,    placeholder: '••••••••' },
  { name: 'password_confirmation', label: 'Confirm Password',        type: 'password', icon: Lock,    placeholder: '••••••••' },
]

const ROLES = [
  { id: 'patient',    label: 'Patient',    icon: UserCheck,   desc: 'Book appointments & tests' },
  { id: 'doctor',     label: 'Doctor',     icon: Stethoscope, desc: 'Manage your patients' },
  { id: 'homecare',   label: 'Home Care',  icon: Home,        desc: 'Offer home services' },
  { id: 'laboratory', label: 'Laboratory', icon: Microscope,  desc: 'Process lab orders' },
]

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ role: 'patient' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const setRole = (role) => setForm({ ...form, role })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await register(form)
      const role = user.role?.name
      if (role === 'doctor') navigate('/doctor')
      else if (role === 'homecare') navigate('/homecare')
      else if (role === 'laboratory') navigate('/lab')
      else navigate('/patient')
    } catch (err) {
      const errs = err.response?.data?.errors
      setError(errs ? Object.values(errs).flat().join(' ') : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      {/* Hero */}
      <div className="auth-hero">
        <div className="hero-content">
          <Link to="/" className="hero-brand" style={{ textDecoration: 'none', color: 'inherit' }}>
            <img
              src="https://rdvmedical.ma/assets/imgs/logo blue.png"
              alt="RendezMed"
              style={{ height: '44px', width: 'auto', objectFit: 'contain', filter: 'brightness(0) invert(1)' }}
            />
          </Link>
          <h2>Join our growing<br/>healthcare network.</h2>
          <p>Whether you're a patient looking for care, or a professional providing it, RendezMed is your unified platform.</p>
          <div className="hero-stats">
            <div className="hero-stat"><strong>Free</strong><span>Registration</span></div>
            <div className="hero-stat"><strong>24/7</strong><span>Platform</span></div>
            <div className="hero-stat"><strong>100%</strong><span>Secure</span></div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="auth-panel">
        <div className="auth-card" style={{ maxWidth: '480px' }}>
          <div className="auth-card-header">
            <h1>Create an account</h1>
            <p>Select your account type to get started</p>
          </div>

          {error && <div className="alert alert-error"><AlertTriangle size={16} />{error}</div>}

          <form onSubmit={submit}>
            <div className="role-selector">
              {ROLES.map(r => {
                const IconComp = r.icon
                return (
                  <div 
                    key={r.id} 
                    className={`role-card ${form.role === r.id ? 'active' : ''}`}
                    onClick={() => setRole(r.id)}
                  >
                    <span className="role-icon"><IconComp size={22} /></span>
                    <div className="role-text">
                      <strong>{r.label}</strong>
                      <span>{r.desc}</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="form-grid">
              {fields.map(({ name, label, type, icon: IconComp, placeholder }) => (
                <div className="field" key={name} style={{ gridColumn: (name === 'password' || name === 'password_confirmation') ? 'span 1' : 'span 2' }}>
                  <label>{label}</label>
                  <div className="input-icon-wrap">
                    <span className="icon"><IconComp size={18} /></span>
                    <input
                      name={name} type={type}
                      placeholder={placeholder}
                      value={form[name] || ''}
                      onChange={handle}
                      required
                    />
                  </div>
                </div>
              ))}
            </div>
            
            <button className="btn-primary" disabled={loading} style={{ marginTop: '1.5rem' }}>
              {loading ? 'Creating account…' : <><span>Create Account</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
