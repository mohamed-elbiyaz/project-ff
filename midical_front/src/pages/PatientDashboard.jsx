import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { Cross, LayoutDashboard, Building2, CalendarDays, ClipboardList, LogOut, Menu, Bell, Stethoscope, Home, Microscope, Calendar, Search } from 'lucide-react'

const TABS = [
  { key: 'overview',  label: 'Overview',     icon: LayoutDashboard },
  { key: 'services',  label: 'Services',      icon: Building2 },
  { key: 'book',      label: 'Book',          icon: CalendarDays },
  { key: 'requests',  label: 'My Requests',   icon: ClipboardList },
]

export default function PatientDashboard() {
  const { user, logout } = useAuth()
  const [tab, setTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [services, setServices] = useState({ doctors: [], homecares: [], labs: [] })
  const [requests, setRequests] = useState({ appointments: [], homecares: [], lab_requests: [] })
  const [form, setForm] = useState({})
  const [msg, setMsg] = useState(null)

  useEffect(() => {
    api.get('/patient/services').then(r => setServices(r.data)).catch(() => {})
    api.get('/patient/requests').then(r => setRequests(r.data)).catch(() => {})
  }, [])

  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'P'

  const bookAppointment = async (e) => {
    e.preventDefault()
    try {
      await api.post('/patient/appointments', form)
      setMsg({ type: 'success', text: 'Appointment booked successfully!' })
      api.get('/patient/requests').then(r => setRequests(r.data))
      setForm({})
      setTimeout(() => setTab('requests'), 1500)
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to book appointment' })
    }
  }

  const navigate = (t) => { setTab(t); setSidebarOpen(false); setMsg(null) }

  const totalRequests =
    (requests.appointments?.length || 0) +
    (requests.homecares?.length || 0) +
    (requests.lab_requests?.length || 0)

  return (
    <div className="dashboard">
      {/* Mobile overlay */}
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="sidebar-brand" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="brand-mark"><Cross size={18} /></div>
            RendezMed
          </Link>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Main Menu</div>
          {TABS.map(({ key, label, icon: IconComp }) => (
            <button key={key} className={`nav-item ${tab === key ? 'active' : ''}`} onClick={() => navigate(key)}>
              <span className="nav-icon"><IconComp size={20} /></span>
              {label}
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar">{initials}</div>
            <div className="user-info">
              <strong>{user?.name}</strong>
              <span>Patient</span>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-left">
            <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={22} /></button>
            <h2>{TABS.find(t => t.key === tab)?.label}</h2>
          </div>
          <div className="topbar-right">
            <button className="notif-btn"><Bell size={20} /><span className="notif-dot" /></button>
            <div className="avatar" style={{ width: 34, height: 34 }}>{initials}</div>
          </div>
        </header>

        <div className="page-content">
          {msg && (
            <div className={`alert alert-${msg.type}`}>{msg.text}</div>
          )}

          {/* ── OVERVIEW ── */}
          {tab === 'overview' && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon blue"><Stethoscope /></div>
                  <div className="stat-body">
                    <strong>{services.doctors?.length || 0}</strong>
                    <span>Available Doctors</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon teal"><Home /></div>
                  <div className="stat-body">
                    <strong>{services.homecares?.length || 0}</strong>
                    <span>Home‑Care Services</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon purple"><Microscope /></div>
                  <div className="stat-body">
                    <strong>{services.labs?.length || 0}</strong>
                    <span>Lab Tests</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green"><ClipboardList /></div>
                  <div className="stat-body">
                    <strong>{totalRequests}</strong>
                    <span>My Requests</span>
                  </div>
                </div>
              </div>

              <div className="grid-3">
                <div className="card">
                  <div className="card-header">
                    <h3>Recent Appointments</h3>
                    <button className="btn-secondary" onClick={() => setTab('requests')}>View all</button>
                  </div>
                  <div className="card-body">
                    {(requests.appointments || []).slice(0, 3).length === 0
                      ? <div className="empty-state"><div className="empty-icon"><Calendar /></div><p>No appointments yet</p></div>
                      : (requests.appointments || []).slice(0, 3).map(a => (
                        <div className="service-item" key={a.id}>
                          <span className="service-name">{a.appointment_date}</span>
                          <span className={`status-pill status-${a.status}`}>{a.status}</span>
                        </div>
                      ))
                    }
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <h3>Lab Orders</h3>
                    <button className="btn-secondary" onClick={() => setTab('requests')}>View all</button>
                  </div>
                  <div className="card-body">
                    {(requests.lab_requests || []).slice(0, 3).length === 0
                      ? <div className="empty-state"><div className="empty-icon"><Microscope /></div><p>No lab orders yet</p></div>
                      : (requests.lab_requests || []).slice(0, 3).map(r => (
                        <div className="service-item" key={r.id}>
                          <span className="service-name">Order #{r.id}</span>
                          <span className={`status-pill status-${r.status}`}>{r.status}</span>
                        </div>
                      ))
                    }
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── SERVICES ── */}
          {tab === 'services' && (
            <div className="grid-3">
              {[
                { label: 'Doctors', icon: Stethoscope, items: services.doctors || [], type: 'doctor' },
                { label: 'Home Care', icon: Home, items: services.homecares || [], type: 'homecare' },
                { label: 'Labs', icon: Microscope, items: services.labs || [], type: 'lab' },
              ].map(({ label, icon: IconComp, items }) => (
                <div className="card" key={label}>
                  <div className="card-header"><h3>{label}</h3></div>
                  <div className="card-body">
                    {items.length === 0
                      ? <div className="empty-state"><div className="empty-icon"><Search /></div><p>No services yet</p></div>
                      : items.map(s => (
                        <div className="service-item" key={s.id}>
                          <span className="service-name">{s.name}</span>
                          <span className="service-price">{s.price} DZD</span>
                        </div>
                      ))
                    }
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── BOOK ── */}
          {tab === 'book' && (
            <div className="form-card">
              <div className="card-header"><h3>Book a Doctor Appointment</h3></div>
              <div className="card-body">
                <form onSubmit={bookAppointment}>
                  <div className="field">
                    <label>Doctor</label>
                    <select onChange={e => setForm({ ...form, doctor_id: e.target.value })} required>
                      <option value="">Select a doctor…</option>
                      {(services.doctors || []).map(d => (
                        <option value={d.provider_id} key={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Appointment Date</label>
                    <input type="date" onChange={e => setForm({ ...form, appointment_date: e.target.value })} required />
                  </div>
                  <div className="field">
                    <label>Appointment Time</label>
                    <input type="time" onChange={e => setForm({ ...form, appointment_time: e.target.value })} required />
                  </div>
                  <div className="field">
                    <label>Notes (optional)</label>
                    <textarea placeholder="Describe your symptoms…" onChange={e => setForm({ ...form, notes: e.target.value })} />
                  </div>
                  <button className="btn-primary"><CalendarDays size={16} /> Confirm Booking</button>
                </form>
              </div>
            </div>
          )}

          {/* ── REQUESTS ── */}
          {tab === 'requests' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="card">
                <div className="card-header"><h3>Appointments</h3></div>
                <div className="table-wrap">
                  {(requests.appointments || []).length === 0
                    ? <div className="empty-state"><div className="empty-icon"><Calendar /></div><p>No appointments yet. <button style={{background:'none',border:'none',color:'var(--accent)',cursor:'pointer'}} onClick={() => setTab('book')}>Book one now →</button></p></div>
                    : <table className="data-table">
                        <thead><tr><th>#</th><th>Date</th><th>Time</th><th>Status</th></tr></thead>
                        <tbody>
                          {requests.appointments.map(a => (
                            <tr key={a.id}>
                              <td>{a.id}</td>
                              <td>{a.appointment_date}</td>
                              <td>{a.appointment_time}</td>
                              <td><span className={`status-pill status-${a.status}`}>{a.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                  }
                </div>
              </div>

              <div className="card">
                <div className="card-header"><h3>Lab Requests</h3></div>
                <div className="table-wrap">
                  {(requests.lab_requests || []).length === 0
                    ? <div className="empty-state"><div className="empty-icon"><Microscope /></div><p>No lab orders yet.</p></div>
                    : <table className="data-table">
                        <thead><tr><th>#</th><th>Date</th><th>Tests</th><th>Status</th></tr></thead>
                        <tbody>
                          {requests.lab_requests.map(r => (
                            <tr key={r.id}>
                              <td>{r.id}</td>
                              <td>{r.requested_date}</td>
                              <td>{r.tests?.length || 0} test(s)</td>
                              <td><span className={`status-pill status-${r.status}`}>{r.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                  }
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
