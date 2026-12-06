import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { Cross, LayoutDashboard, CalendarDays, UserCircle, LogOut, Menu, Calendar, Clock, CheckCircle, Save } from 'lucide-react'

const TABS = [
  { key: 'overview',      label: 'Overview',      icon: LayoutDashboard },
  { key: 'appointments',  label: 'Appointments',   icon: CalendarDays },
  { key: 'profile',       label: 'My Profile',     icon: UserCircle },
]

export default function DoctorDashboard() {
  const { user, logout } = useAuth()
  const [tab, setTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [appointments, setAppointments] = useState([])
  const [profile, setProfile] = useState(null)
  const [profileForm, setProfileForm] = useState({})
  const [msg, setMsg] = useState(null)

  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'D'

  const load = () => {
    api.get('/doctor/appointments').then(r => setAppointments(r.data.appointments ?? [])).catch(() => {})
    api.get('/doctor/profile').then(r => { setProfile(r.data.profile); setProfileForm(r.data.profile || {}) }).catch(() => {})
  }

  useEffect(() => { load() }, [])

  const updateStatus = async (id, status) => {
    await api.put(`/doctor/appointments/${id}/status`, { status })
    setMsg({ type: 'success', text: `Appointment marked as ${status}` })
    load()
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    try {
      await api.post('/doctor/profile', profileForm)
      setMsg({ type: 'success', text: 'Profile updated successfully!' })
      load()
    } catch (err) {
      const errors = err?.response?.data?.errors
      if (errors) {
        const first = Object.values(errors).flat()[0]
        setMsg({ type: 'error', text: first })
      } else {
        setMsg({ type: 'error', text: err?.response?.data?.message || 'Failed to save profile.' })
      }
    }
  }

  const navigate = (t) => { setTab(t); setSidebarOpen(false); setMsg(null) }

  const pending   = appointments.filter(a => a.status === 'pending').length
  const confirmed = appointments.filter(a => a.status === 'confirmed').length

  return (
    <div className="dashboard">
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="sidebar-brand" style={{ textDecoration: 'none' }}>
            <img
              src="https://rdvmedical.ma/assets/imgs/logo blue.png"
              alt="RendezMed"
              style={{ height: '38px', width: 'auto', objectFit: 'contain' }}
            />
          </Link>
        </div>
        <div className="sidebar-section">
          <div className="sidebar-label">Doctor Panel</div>
          {TABS.map(({ key, label, icon: IconComp }) => (
            <button key={key} className={`nav-item ${tab === key ? 'active' : ''}`} onClick={() => navigate(key)}>
              <span className="nav-icon"><IconComp size={20} /></span>{label}
            </button>
          ))}
        </div>
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar">{initials}</div>
            <div className="user-info">
              <strong>{user?.name}</strong>
              <span>Doctor</span>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={22} /></button>
            <h2>{TABS.find(t => t.key === tab)?.label}</h2>
          </div>
          <div className="topbar-right">
            <span className="badge badge-blue">Doctor</span>
            <div className="avatar" style={{ width: 34, height: 34 }}>{initials}</div>
          </div>
        </header>

        <div className="page-content">
          {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

          {tab === 'overview' && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon blue"><Calendar /></div>
                  <div className="stat-body"><strong>{appointments.length}</strong><span>Total Appointments</span></div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon blue"><Clock /></div>
                  <div className="stat-body"><strong>{pending}</strong><span>Pending</span></div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green"><CheckCircle /></div>
                  <div className="stat-body"><strong>{confirmed}</strong><span>Confirmed</span></div>
                </div>
              </div>
              <div className="card">
                <div className="card-header"><h3>Upcoming Appointments</h3></div>
                <div className="table-wrap">
                  {appointments.length === 0
                    ? <div className="empty-state"><div className="empty-icon"><Calendar /></div><p>No appointments yet.</p></div>
                    : <table className="data-table">
                        <thead><tr><th>#</th><th>Patient</th><th>Date</th><th>Time</th><th>Status</th><th>Action</th></tr></thead>
                        <tbody>
                          {appointments.map(a => (
                            <tr key={a.id}>
                              <td>#{a.id}</td>
                              <td>{a.patient?.name ?? '—'}</td>
                              <td>{a.appointment_date}</td>
                              <td>{a.appointment_time}</td>
                              <td><span className={`status-pill status-${a.status}`}>{a.status}</span></td>
                              <td>
                                {a.status === 'pending' && (
                                  <div style={{ display: 'flex', gap: '.5rem' }}>
                                    <button className="btn-secondary" onClick={() => updateStatus(a.id, 'confirmed')}>Confirm</button>
                                    <button className="btn-danger" onClick={() => updateStatus(a.id, 'cancelled')}>Cancel</button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                  }
                </div>
              </div>
            </>
          )}

          {tab === 'appointments' && (
            <div className="card">
              <div className="card-header"><h3>All Appointments</h3><span className="badge badge-blue">{appointments.length}</span></div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>#</th><th>Patient</th><th>Date</th><th>Time</th><th>Notes</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {appointments.map(a => (
                      <tr key={a.id}>
                        <td>#{a.id}</td>
                        <td>{a.patient?.name ?? '—'}</td>
                        <td>{a.appointment_date}</td>
                        <td>{a.appointment_time}</td>
                        <td style={{ color: 'var(--gray-500)', fontSize: '.8rem' }}>{a.notes || '—'}</td>
                        <td><span className={`status-pill status-${a.status}`}>{a.status}</span></td>
                        <td>
                          {a.status === 'pending' && (
                            <div style={{ display: 'flex', gap: '.5rem' }}>
                              <button className="btn-secondary" onClick={() => updateStatus(a.id, 'confirmed')}>Confirm</button>
                              <button className="btn-danger" onClick={() => updateStatus(a.id, 'cancelled')}>Cancel</button>
                            </div>
                          )}
                          {a.status === 'confirmed' && (
                            <button className="btn-secondary" onClick={() => updateStatus(a.id, 'completed')}>Complete</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <div className="form-card">
              <div className="card-header"><h3>Doctor Profile</h3></div>
              <div className="card-body">
                <form onSubmit={saveProfile}>
                  <div className="field">
                    <label>Specialization <span style={{color:'red'}}>*</span></label>
                    <input
                      type="text"
                      placeholder="e.g. Cardiology"
                      value={profileForm.specialty || ''}
                      onChange={e => setProfileForm({ ...profileForm, specialty: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Bio</label>
                    <textarea
                      placeholder="Brief description about yourself…"
                      value={profileForm.bio || ''}
                      onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Consultation Fee (MAD) <span style={{color:'red'}}>*</span></label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 300"
                      value={profileForm.consultation_fee || ''}
                      onChange={e => setProfileForm({ ...profileForm, consultation_fee: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Available From (HH:MM)</label>
                    <input
                      type="time"
                      value={profileForm.available_from || ''}
                      onChange={e => setProfileForm({ ...profileForm, available_from: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Available To (HH:MM)</label>
                    <input
                      type="time"
                      value={profileForm.available_to || ''}
                      onChange={e => setProfileForm({ ...profileForm, available_to: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="btn-primary"><Save size={16} /> Save Profile</button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
