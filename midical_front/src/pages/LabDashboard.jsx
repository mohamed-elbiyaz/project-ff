import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { 
  Cross, 
  ClipboardList, 
  Microscope, 
  Building2, 
  LogOut, 
  Menu, 
  Clock, 
  CheckCircle, 
  Plus, 
  Save,
  Trash2
} from 'lucide-react'

const TABS = [
  { key: 'requests', label: 'Lab Orders', icon: ClipboardList },
  { key: 'tests',    label: 'Test Catalog', icon: Microscope },
  { key: 'profile',  label: 'Lab Profile',  icon: Building2 },
]

export default function LabDashboard() {
  const { user, logout } = useAuth()
  const [tab, setTab] = useState('requests')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [requests, setRequests] = useState([])
  const [tests, setTests] = useState([])
  const [profile, setProfile] = useState(null)
  const [profileForm, setProfileForm] = useState({})
  const [testForm, setTestForm] = useState({ name: '', description: '', price: '' })
  const [msg, setMsg] = useState(null)

  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'L'

  const load = () => {
    api.get('/lab/requests').then(r => setRequests(r.data.requests ?? [])).catch(() => {})
    api.get('/lab/tests').then(r => setTests(r.data.tests ?? [])).catch(() => {})
    api.get('/lab/profile').then(r => { setProfile(r.data.profile); setProfileForm(r.data.profile || {}) }).catch(() => {})
  }

  useEffect(() => { load() }, [])

  const updateStatus = async (id, status) => {
    await api.post(`/lab/requests/${id}/status`, { status })
    setMsg({ type: 'success', text: `Status updated to ${status}` })
    load()
  }

  const addTest = async (e) => {
    e.preventDefault()
    await api.post('/lab/tests', testForm)
    setMsg({ type: 'success', text: 'Lab test added successfully!' })
    setTestForm({ name: '', description: '', price: '' })
    load()
  }

  const deleteTest = async (id) => {
    if (!window.confirm('Delete this test from catalog?')) return
    await api.delete(`/lab/tests/${id}`)
    setMsg({ type: 'success', text: 'Lab test removed successfully.' })
    load()
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    await api.post('/lab/profile', profileForm)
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
          <div className="sidebar-label">Laboratory Panel</div>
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
              <strong>{user?.name}</strong><span>Laboratory</span>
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
            <span className="badge badge-teal">Laboratory</span>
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
                    <span>Total Orders</span>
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
                    <strong>{requests.filter(r => r.status === 'results_ready').length}</strong>
                    <span>Completed</span>
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="card-header">
                  <h3>Lab Orders</h3>
                </div>
                <div className="table-wrap">
                  {requests.length === 0
                    ? <div className="empty-state">
                        <div className="empty-icon">
                          <Microscope size={40} style={{ color: 'var(--gray-350)' }} />
                        </div>
                        <p>No lab orders yet.</p>
                      </div>
                    : <table className="data-table">
                        <thead>
                          <tr>
                            <th>Order #</th>
                            <th>Patient</th>
                            <th>Tests Ordered</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {requests.map(r => (
                            <tr key={r.id}>
                              <td>#{r.id}</td>
                              <td>{r.patient?.name ?? '—'}</td>
                              <td>{r.tests?.map(t => t.service?.name).join(', ') || 'None'}</td>
                              <td>{r.requested_date}</td>
                              <td><span className={`status-pill status-${r.status}`}>{r.status}</span></td>
                              <td>
                                {r.status === 'pending' && (
                                  <div style={{ display: 'flex', gap: '.5rem' }}>
                                    <button className="btn-secondary" onClick={() => updateStatus(r.id, 'confirmed')}>Accept</button>
                                    <button className="btn-danger" onClick={() => updateStatus(r.id, 'cancelled')}>Decline</button>
                                  </div>
                                )}
                                {r.status === 'confirmed' && (
                                  <button className="btn-secondary" onClick={() => updateStatus(r.id, 'sample_collected')}>Sample Collected</button>
                                )}
                                {r.status === 'sample_collected' && (
                                  <button className="btn-secondary" onClick={() => updateStatus(r.id, 'results_ready')}>Results Ready</button>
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

          {/* TESTS */}
          {tab === 'tests' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-card">
                <div className="card-header">
                  <h3><Plus size={18} style={{ marginRight: 6 }} /> Add Lab Test</h3>
                </div>
                <div className="card-body">
                  <form onSubmit={addTest}>
                    <div className="field"><label>Test Name</label>
                      <input placeholder="e.g. Complete Blood Count (CBC)" value={testForm.name} onChange={e => setTestForm({ ...testForm, name: e.target.value })} required />
                    </div>
                    <div className="field"><label>Description</label>
                      <textarea placeholder="Describe the test…" value={testForm.description} onChange={e => setTestForm({ ...testForm, description: e.target.value })} />
                    </div>
                    <div className="field"><label>Price (DZD)</label>
                      <input type="number" min="0" placeholder="e.g. 1500" value={testForm.price} onChange={e => setTestForm({ ...testForm, price: e.target.value })} required />
                    </div>
                    <button className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Plus size={16} /> Add Test to Catalog
                    </button>
                  </form>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3>Test Catalog</h3>
                  <span className="badge badge-teal">{tests.length}</span>
                </div>
                <div className="table-wrap">
                  {tests.length === 0
                    ? <div className="empty-state">
                        <div className="empty-icon">
                          <Microscope size={40} style={{ color: 'var(--gray-350)' }} />
                        </div>
                        <p>No tests in catalog.</p>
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
                          {tests.map(s => (
                            <tr key={s.id}>
                              <td>{s.name}</td>
                              <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{s.price} DZD</td>
                              <td>
                                <button className="btn-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} onClick={() => deleteTest(s.id)}>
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
                <h3><Building2 size={18} style={{ marginRight: 6 }} /> Laboratory Profile</h3>
              </div>
              <div className="card-body">
                <form onSubmit={saveProfile}>
                  <div className="field"><label>Laboratory Name</label>
                    <input type="text" placeholder="e.g. Central City Lab" value={profileForm.lab_name || ''} onChange={e => setProfileForm({ ...profileForm, lab_name: e.target.value })} required />
                  </div>
                  <div className="field"><label>Description</label>
                    <textarea placeholder="Describe your laboratory facilities…" value={profileForm.description || ''} onChange={e => setProfileForm({ ...profileForm, description: e.target.value })} />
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
