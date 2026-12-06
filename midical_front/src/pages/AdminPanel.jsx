import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { 
  Cross, 
  Users, 
  Settings, 
  LogOut, 
  Menu, 
  Stethoscope, 
  UserCheck,
  Trash2,
  FolderOpen
} from 'lucide-react'

const TABS = [
  { key: 'users',    label: 'Users',    icon: Users },
  { key: 'services', label: 'Services', icon: Settings },
]

export default function AdminPanel() {
  const { user, logout } = useAuth()
  const [tab, setTab] = useState('users')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [users, setUsers] = useState([])
  const [services, setServices] = useState([])
  const [msg, setMsg] = useState(null)

  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'A'

  const loadUsers    = () => api.get('/admin/users').then(r => setUsers(r.data.data ?? r.data)).catch(() => {})
  const loadServices = () => api.get('/admin/services').then(r => setServices(r.data.data ?? r.data)).catch(() => {})

  useEffect(() => { loadUsers(); loadServices() }, [])

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return
    await api.delete(`/admin/users/${id}`)
    setMsg({ type: 'success', text: 'User deleted successfully.' })
    loadUsers()
  }

  const deleteService = async (id) => {
    if (!window.confirm('Delete this service?')) return
    await api.delete(`/admin/services/${id}`)
    setMsg({ type: 'success', text: 'Service deleted successfully.' })
    loadServices()
  }

  const navigate = (t) => { setTab(t); setSidebarOpen(false); setMsg(null) }

  const roleBadge = (name) => {
    const map = { admin: 'badge-purple', doctor: 'badge-blue', homecare: 'badge-orange', laboratory: 'badge-teal', patient: 'badge-green' }
    return map[name] || 'badge-default'
  }

  return (
    <div className="dashboard">
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />

      {/* Sidebar */}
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
          <div className="sidebar-label">Management</div>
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
              <strong>{user?.name}</strong>
              <span>Administrator</span>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Menu size={20} />
            </button>
            <h2>
              {tab === 'users' ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Users size={20} /> Manage Users
                </span>
              ) : (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Settings size={20} /> Manage Services
                </span>
              )}
            </h2>
          </div>
          <div className="topbar-right">
            <span className="badge badge-purple">Admin</span>
            <div className="avatar" style={{ width: 34, height: 34 }}>{initials}</div>
          </div>
        </header>

        <div className="page-content">
          {/* Stats bar */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue">
                <Users size={22} />
              </div>
              <div className="stat-body">
                <strong>{users.length}</strong>
                <span>Total Users</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon teal">
                <Settings size={22} />
              </div>
              <div className="stat-body">
                <strong>{services.length}</strong>
                <span>Total Services</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue">
                <Stethoscope size={22} />
              </div>
              <div className="stat-body">
                <strong>{users.filter(u => u.role?.name === 'doctor').length}</strong>
                <span>Doctors</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">
                <UserCheck size={22} />
              </div>
              <div className="stat-body">
                <strong>{users.filter(u => u.role?.name === 'patient').length}</strong>
                <span>Patients</span>
              </div>
            </div>
          </div>

          {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

          {/* USERS TABLE */}
          {tab === 'users' && (
            <div className="card">
              <div className="card-header">
                <h3>All Users</h3>
                <span className="badge badge-blue">{users.length} total</span>
              </div>
              <div className="table-wrap">
                {users.length === 0
                  ? <div className="empty-state">
                      <div className="empty-icon">
                        <Users size={40} style={{ color: 'var(--gray-350)' }} />
                      </div>
                      <p>No users found.</p>
                    </div>
                  : <table className="data-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u.id}>
                            <td style={{ color: 'var(--gray-400)', fontWeight: 600 }}>#{u.id}</td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
                                <div className="avatar" style={{ width: 28, height: 28, fontSize: '.65rem' }}>
                                  {u.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                                </div>
                                {u.name}
                              </div>
                            </td>
                            <td style={{ color: 'var(--gray-500)' }}>{u.email}</td>
                            <td>
                              <span className={`badge ${roleBadge(u.role?.name)}`}>
                                {u.role?.name ?? '—'}
                              </span>
                            </td>
                            <td>
                              <button className="btn-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} onClick={() => deleteUser(u.id)}>
                                <Trash2 size={14} /> Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                }
              </div>
            </div>
          )}

          {/* SERVICES TABLE */}
          {tab === 'services' && (
            <div className="card">
              <div className="card-header">
                <h3>All Services</h3>
                <span className="badge badge-teal">{services.length} total</span>
              </div>
              <div className="table-wrap">
                {services.length === 0
                  ? <div className="empty-state">
                      <div className="empty-icon">
                        <FolderOpen size={40} style={{ color: 'var(--gray-350)' }} />
                      </div>
                      <p>No services found.</p>
                    </div>
                  : <table className="data-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Type</th>
                          <th>Price</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {services.map(s => (
                          <tr key={s.id}>
                            <td style={{ color: 'var(--gray-400)', fontWeight: 600 }}>#{s.id}</td>
                            <td style={{ fontWeight: 500 }}>{s.name}</td>
                            <td>
                              <span className={`badge ${s.type === 'doctor' ? 'badge-blue' : s.type === 'homecare' ? 'badge-orange' : 'badge-teal'}`}>
                                {s.type}
                              </span>
                            </td>
                            <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{s.price} DZD</td>
                            <td>
                              <button className="btn-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} onClick={() => deleteService(s.id)}>
                                <Trash2 size={14} /> Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                }
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
