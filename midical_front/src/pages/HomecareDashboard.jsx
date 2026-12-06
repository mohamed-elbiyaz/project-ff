import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { 
  Cross, 
  ClipboardList, 
  Wrench, 
  UserCircle, 
  LogOut, 
  Menu, 
  Clock, 
  CheckCircle, 
  Home, 
  Plus, 
  Save,
  Trash2
} from 'lucide-react'

const TABS = [
  { key: 'requests', label: 'Visit Requests', icon: ClipboardList },
  { key: 'services', label: 'My Services',    icon: Wrench },
  { key: 'profile',  label: 'My Profile',     icon: UserCircle },
]

export default function HomecareDashboard() {
  const { user, logout } = useAuth()
  const [tab, setTab] = useState('requests')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [requests, setRequests] = useState([])
  const [services, setServices] = useState([])
  const [profile, setProfile] = useState(null)
  const [profileForm, setProfileForm] = useState({})
  const [serviceForm, setServiceForm] = useState({ name: '', description: '', price: '' })
  const [msg, setMsg] = useState(null)

  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'H'

  const load = () => {
    api.get('/homecare/requests').then(r => setRequests(r.data.requests ?? [])).catch(() => {})
    api.get('/homecare/services').then(r => setServices(r.data.services ?? [])).catch(() => {})
    api.get('/homecare/profile').then(r => { setProfile(r.data.profile); setProfileForm(r.data.profile || {}) }).catch(() => {})
  }

  useEffect(() => { load() }, [])

  const updateStatus = async (id, status) => {
    await api.put(`/homecare/requests/${id}/status`, { status })
    setMsg({ type: 'success', text: `Status updated to ${status}` })
    load()
  }

  const addService = async (e) => {
    e.preventDefault()
    await api.post('/homecare/services', serviceForm)
    setMsg({ type: 'success', text: 'Service added successfully!' })
    setServiceForm({ name: '', description: '', price: '' })
    load()
  }

  const deleteService = async (id) => {
    await api.delete(`/homecare/services/${id}`)
    setMsg({ type: 'success', text: 'Service removed successfully.' })
    load()
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    await api.post('/homecare/profile', profileForm)
    setMsg({ type: 'success', text: 'Profile updated successfully!' })
    load()
  }

  const navigate = (t) => { setTab(t); setSidebarOpen(false); setMsg(null) }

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
          <div className="sidebar-label">Home Care Panel</div>
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} className={`nav-item ${tab === key ? 'active' : ''}`} onClick={() => navigate(key)}>
              <span className="nav-icon">
                <Icon size={18} />
              </span>
              {label}
            </button>
          ))}
        </div>
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar">{initials}</div>
            <div className="user-info">
              <strong>{user?.name}</strong><span>Home Care</span>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Menu size={20} />
            </button>
            <h2>{TABS.find(t => t.key === tab)?.label}</h2>
          </div>
          <div className="topbar-right">
            <span className="badge badge-orange">Home Care</span>
            <div className="avatar" style={{ width: 34, height: 34 }}>{initials}</div>
          </div>
        </header>

        <div className="page-content">
          {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

          {/* REQUESTS */}
          {tab === 'requests' && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon blue">
                    <ClipboardList size={22} />
                  </div>
                  <div className="stat-body">
                    <strong>{requests.length}</strong>
                    <span>Total Requests</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon blue">
                    <Clock size={22} />
                  </div>
                  <div className="stat-body">
                    <strong>{requests.filter(r => r.status === 'pending').length}</strong>
                    <span>Pending</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green">
                    <CheckCircle size={22} />
                  </div>
                  <div className="stat-body">
                    <strong>{requests.filter(r => r.status === 'completed').length}</strong>
                    <span>Completed</span>
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="card-header">
                  <h3>Visit Requests</h3>
                </div>
                <div className="table-wrap">
                  {requests.length === 0
                    ? <div className="empty-state">
                        <div className="empty-icon">
                          <Home size={40} style={{ color: 'var(--gray-350)' }} />
                        </div>
                        <p>No visit requests yet.</p>
                      </div>
                    : <table className="data-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Patient</th>
                            <th>Service</th>
                            <th>Date</th>
                            <th>Address</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {requests.map(r => (
                            <tr key={r.id}>
                              <td>#{r.id}</td>
                              <td>{r.patient?.name ?? '—'}</td>
                              <td>{r.service?.name ?? '—'}</td>
                              <td>{r.requested_date}</td>
                              <td style={{ fontSize: '.8rem', color: 'var(--gray-500)' }}>{r.address}</td>
                              <td><span className={`status-pill status-${r.status}`}>{r.status}</span></td>
                              <td>
                                {r.status === 'pending' && (
                                  <div style={{ display: 'flex', gap: '.5rem' }}>
                                    <button className="btn-secondary" onClick={() => updateStatus(r.id, 'confirmed')}>Accept</button>
                                    <button className="btn-danger" onClick={() => updateStatus(r.id, 'cancelled')}>Decline</button>
                                  </div>
                                )}
                                {r.status === 'confirmed' && (
                                  <button className="btn-secondary" onClick={() => updateStatus(r.id, 'completed')}>Complete</button>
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

          {/* SERVICES */}
          {tab === 'services' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-card">
                <div className="card-header">
                  <h3><Plus size={18} style={{ marginRight: 6 }} /> Add Service</h3>
                </div>
                <div className="card-body">
                  <form onSubmit={addService}>
                    <div className="field"><label>Service Name</label>
                      <input placeholder="e.g. Wound Dressing" value={serviceForm.name} onChange={e => setServiceForm({ ...serviceForm, name: e.target.value })} required />
                    </div>
                    <div className="field"><label>Description</label>
                      <textarea placeholder="Describe the service…" value={serviceForm.description} onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })} />
                    </div>
                    <div className="field"><label>Price (DZD)</label>
                      <input type="number" min="0" placeholder="e.g. 1500" value={serviceForm.price} onChange={e => setServiceForm({ ...serviceForm, price: e.target.value })} required />
                    </div>
                    <button className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Plus size={16} /> Add Service
                    </button>
                  </form>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3>My Services</h3>
                  <span className="badge badge-orange">{services.length}</span>
                </div>
                <div className="table-wrap">
                  {services.length === 0
                    ? <div className="empty-state">
                        <div className="empty-icon">
                          <Wrench size={40} style={{ color: 'var(--gray-350)' }} />
                        </div>
                        <p>No services yet.</p>
                      </div>
                    : <table className="data-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Price</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {services.map(s => (
                            <tr key={s.id}>
                              <td>{s.name}</td>
                              <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{s.price} DZD</td>
                              <td>
                                <button className="btn-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} onClick={() => deleteService(s.id)}>
                                  <Trash2 size={14} /> Remove
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                  }
                </div>
              </div>
            </div>
          )}

          {/* PROFILE */}
          {tab === 'profile' && (
            <div className="form-card">
              <div className="card-header">
                <h3><UserCircle size={18} style={{ marginRight: 6 }} /> Provider Profile</h3>
              </div>
              <div className="card-body">
                <form onSubmit={saveProfile}>
                  <div className="field"><label>Provider Name / Clinic Name</label>
                    <input type="text" placeholder="Your clinic or name" value={profileForm.provider_name || ''} onChange={e => setProfileForm({ ...profileForm, provider_name: e.target.value })} required />
                  </div>
                  <div className="field"><label>Description</label>
                    <textarea placeholder="Describe your services…" value={profileForm.description || ''} onChange={e => setProfileForm({ ...profileForm, description: e.target.value })} />
                  </div>
                  <button className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Save size={16} /> Save Profile
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
