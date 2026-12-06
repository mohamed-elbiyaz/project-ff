import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { Cross, LayoutDashboard, Building2, CalendarDays, ClipboardList, LogOut, Menu, Bell, Stethoscope, Home, Microscope, Calendar, Search, X, MapPin, Clock } from 'lucide-react'

const TABS = [
  { key: 'overview',  label: 'Overview',     icon: LayoutDashboard },
  { key: 'services',  label: 'Services',      icon: Building2 },
  { key: 'book',      label: 'Book',          icon: CalendarDays },
  { key: 'requests',  label: 'My Requests',   icon: ClipboardList },
]

export default function PatientDashboard() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [tab, setTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [services, setServices] = useState({ doctors: [], homecares: [], labs: [] })
  const [requests, setRequests] = useState({ appointments: [], homecares: [], lab_requests: [] })
  const [form, setForm] = useState({})
  const [msg, setMsg] = useState(null)

  // Doctor search state
  const [doctorSearch, setDoctorSearch] = useState('')
  const [doctorResults, setDoctorResults] = useState([])
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [searchLoading, setSearchLoading] = useState(false)

  // Doctor profile modal state
  const [viewingDoctorProfile, setViewingDoctorProfile] = useState(null)

  useEffect(() => {
    api.get('/patient/services').then(r => setServices(r.data)).catch(() => {})
    api.get('/patient/requests').then(r => setRequests(r.data)).catch(() => {})
    
    // Check if redirected with a booking action
    if (location.state?.tab === 'book' && location.state?.doctor) {
      setTab('book')
      setSelectedDoctor(location.state.doctor)
      setForm(f => ({ ...f, doctor_id: location.state.doctor.id }))
    } else {
      fetchDoctors('')
    }
  }, [location.state])

  const fetchDoctors = async (q) => {
    setSearchLoading(true)
    try {
      const res = await api.get('/public/doctors', { params: q ? { q } : {} })
      setDoctorResults(res.data.doctors || [])
    } catch {
      setDoctorResults([])
    } finally {
      setSearchLoading(false)
    }
  }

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

  const navigate = (t) => {
    setTab(t)
    setSidebarOpen(false)
    setMsg(null)
    if (t === 'book') {
      setSelectedDoctor(null)
      setForm({})
      setDoctorSearch('')
      fetchDoctors('')
    }
  }

  const handleDoctorSearch = (e) => {
    const val = e.target.value
    setDoctorSearch(val)
    fetchDoctors(val)
  }

  const selectDoctor = (doctor) => {
    setSelectedDoctor(doctor)
    setForm(f => ({ ...f, doctor_id: doctor.id }))
  }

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
          <Link to="/" className="sidebar-brand" style={{ textDecoration: 'none' }}>
            <img
              src="https://rdvmedical.ma/assets/imgs/logo blue.png"
              alt="RendezMed"
              style={{ height: '38px', width: 'auto', objectFit: 'contain' }}
            />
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
                        <div className="service-item" key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span 
                              style={{ fontWeight: 600, color: 'var(--primary)', cursor: 'pointer' }}
                              onClick={() => {
                                if (a.doctor) {
                                  setViewingDoctorProfile({
                                    id: a.doctor.id,
                                    name: a.doctor.name,
                                    specialty: a.doctor.doctor_profile?.specialty || '—',
                                    bio: a.doctor.doctor_profile?.bio || '',
                                    consultation_fee: a.doctor.doctor_profile?.consultation_fee,
                                    available_from: a.doctor.doctor_profile?.available_from,
                                    available_to: a.doctor.doctor_profile?.available_to,
                                    address: a.doctor.address,
                                    phone: a.doctor.phone
                                  })
                                }
                              }}
                            >
                              {a.doctor ? `Dr. ${a.doctor.name}` : 'Doctor'}
                            </span>
                            <span style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>
                              {a.appointment_date}
                            </span>
                          </div>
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

          {tab === 'book' && (
            <div className="form-card">
              <div className="card-header"><h3>Book a Doctor Appointment</h3></div>
              <div className="card-body">

                {/* ── Step 1: Search Doctor ── */}
                {!selectedDoctor ? (
                  <div>
                    <div className="field">
                      <label>Search for a Doctor</label>
                      <div style={{ position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                        <input
                          type="text"
                          placeholder="Name or specialty (e.g. Cardiologue)…"
                          value={doctorSearch}
                          onChange={handleDoctorSearch}
                          style={{ paddingLeft: '2.25rem' }}
                        />
                      </div>
                    </div>

                    {searchLoading && <p style={{ color: 'var(--gray-500)', fontSize: '.9rem' }}>Searching…</p>}

                    {!searchLoading && doctorResults.length === 0 && (
                      <div className="empty-state">
                        <div className="empty-icon"><Stethoscope /></div>
                        <p>No doctors found.</p>
                      </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                      {doctorResults.map(d => (
                        <div
                          key={d.id}
                          onClick={() => selectDoctor(d)}
                          style={{
                            border: '1px solid var(--border)',
                            borderRadius: '10px',
                            padding: '0.85rem 1rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            transition: 'all 0.2s',
                            background: 'var(--surface)',
                          }}
                          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                        >
                          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Stethoscope size={20} style={{ color: 'var(--primary)' }} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <strong style={{ display: 'block' }}>{d.name}</strong>
                            <span style={{ fontSize: '.85rem', color: 'var(--gray-500)' }}>{d.specialty}</span>
                            {d.address && (
                              <span style={{ fontSize: '.8rem', color: 'var(--gray-400)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '2px' }}>
                                <MapPin size={12} /> {d.address}
                              </span>
                            )}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'flex-end' }}>
                            {d.consultation_fee && (
                              <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '.95rem', whiteSpace: 'nowrap' }}>
                                {d.consultation_fee} MAD
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setViewingDoctorProfile({
                                  id: d.id,
                                  name: d.name,
                                  specialty: d.specialty || '—',
                                  bio: d.bio || '',
                                  consultation_fee: d.consultation_fee,
                                  available_from: d.available_from,
                                  available_to: d.available_to,
                                  address: d.address,
                                  phone: d.phone
                                });
                              }}
                              className="btn-secondary"
                              style={{
                                padding: '0.25rem 0.75rem',
                                fontSize: '0.8rem',
                                borderRadius: '6px',
                                border: '1px solid var(--primary)',
                                color: 'var(--primary)',
                                background: 'transparent',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                              }}
                            >
                              Voir Profil
                            </button>
                            {d.available_from && d.available_to && (
                              <span style={{ fontSize: '.78rem', color: 'var(--gray-400)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                <Clock size={11} /> {d.available_from.substring(0, 5)}–{d.available_to.substring(0, 5)}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* ── Step 2: Fill Appointment Form ── */
                  <form onSubmit={bookAppointment}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', background: 'var(--primary-light)', borderRadius: '10px', marginBottom: '1.25rem' }}>
                      <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Stethoscope size={18} style={{ color: '#fff' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <strong>{selectedDoctor.name}</strong>
                        <span style={{ display: 'block', fontSize: '.85rem', color: 'var(--gray-500)' }}>{selectedDoctor.specialty}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setSelectedDoctor(null); setForm({}); fetchDoctors(doctorSearch) }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}
                        title="Change doctor"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div className="field">
                      <label>Appointment Date</label>
                      <input
                        type="date"
                        min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                        onChange={e => setForm({ ...form, appointment_date: e.target.value })}
                        required
                      />
                    </div>
                    <div className="field">
                      <label>Appointment Time</label>
                      <input
                        type="time"
                        onChange={e => setForm({ ...form, appointment_time: e.target.value })}
                        required
                      />
                    </div>
                    <div className="field">
                      <label>Notes (optional)</label>
                      <textarea
                        placeholder="Describe your symptoms…"
                        onChange={e => setForm({ ...form, notes: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn-primary">
                      <CalendarDays size={16} /> Confirm Booking
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* ── REQUESTS ── */}
          {tab === 'requests' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="card">
                <div className="card-header"><h3>Appointments</h3></div>
                <div className="table-wrap">
                  {(requests.appointments || []).length === 0
                    ? <div className="empty-state"><div className="empty-icon"><Calendar /></div><p>No appointments yet. <button style={{background:'none',border:'none',color:'var(--accent)',cursor:'pointer'}} onClick={() => setTab('book')}>Book one now →</button></p></div>
                    : <table className="data-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Doctor</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {requests.appointments.map(a => (
                            <tr key={a.id}>
                              <td>{a.id}</td>
                              <td>
                                <span 
                                  style={{ fontWeight: 600, color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}
                                  onClick={() => {
                                    if (a.doctor) {
                                      setViewingDoctorProfile({
                                        id: a.doctor.id,
                                        name: a.doctor.name,
                                        specialty: a.doctor.doctor_profile?.specialty || '—',
                                        bio: a.doctor.doctor_profile?.bio || '',
                                        consultation_fee: a.doctor.doctor_profile?.consultation_fee,
                                        available_from: a.doctor.doctor_profile?.available_from,
                                        available_to: a.doctor.doctor_profile?.available_to,
                                        address: a.doctor.address,
                                        phone: a.doctor.phone
                                      })
                                    }
                                  }}
                                >
                                  {a.doctor ? `Dr. ${a.doctor.name}` : '—'}
                                </span>
                              </td>
                              <td>{a.appointment_date}</td>
                              <td>{a.appointment_time ? a.appointment_time.substring(0, 5) : ''}</td>
                              <td><span className={`status-pill status-${a.status}`}>{a.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                  }
                </div>
              </div>

              {/* Home Care Requests Table */}
              <div className="card">
                <div className="card-header"><h3>Home Care Requests</h3></div>
                <div className="table-wrap">
                  {(requests.homecares || []).length === 0
                    ? <div className="empty-state"><div className="empty-icon"><Home /></div><p>No home care requests yet.</p></div>
                    : <table className="data-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Provider</th>
                            <th>Service</th>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {requests.homecares.map(h => (
                            <tr key={h.id}>
                              <td>{h.id}</td>
                              <td>{h.provider ? h.provider.name : '—'}</td>
                              <td>{h.service ? h.service.name : '—'}</td>
                              <td>{h.requested_date}</td>
                              <td>{h.requested_time ? h.requested_time.substring(0, 5) : ''}</td>
                              <td><span className={`status-pill status-${h.status}`}>{h.status}</span></td>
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

      {/* Doctor Profile Modal */}
      {viewingDoctorProfile && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '1rem',
        }} onClick={() => setViewingDoctorProfile(null)}>
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '550px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            animation: 'slideUp 0.3s ease-out',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ position: 'relative', height: '140px', background: 'linear-gradient(135deg, var(--primary-light) 0%, var(--primary) 100%)', borderTopLeftRadius: '15px', borderTopRightRadius: '15px' }}>
              <button
                type="button"
                onClick={() => setViewingDoctorProfile(null)}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: '#fff',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
              >
                <X size={18} />
              </button>
              <div style={{
                position: 'absolute',
                bottom: '-40px',
                left: '24px',
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: 'var(--primary-light)',
                border: '4px solid var(--surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)',
              }}>
                <Stethoscope size={36} />
              </div>
            </div>
            
            <div style={{ padding: '56px 24px 24px 24px' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Dr. {viewingDoctorProfile.name}</h2>
              <p style={{ color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '4px' }}>
                <Cross size={14} /> {viewingDoctorProfile.specialty}
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', margin: '1.5rem 0', padding: '1rem', background: 'var(--surface-hover)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)', display: 'block' }}>Tarif de consultation</span>
                  <strong style={{ fontSize: '1rem', color: 'var(--text)' }}>
                    {viewingDoctorProfile.consultation_fee ? `${viewingDoctorProfile.consultation_fee} MAD` : '—'}
                  </strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)', display: 'block' }}>Disponibilité</span>
                  <strong style={{ fontSize: '1rem', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={14} /> {viewingDoctorProfile.available_from ? `${viewingDoctorProfile.available_from.substring(0, 5)} - ${viewingDoctorProfile.available_to.substring(0, 5)}` : 'Non spécifié'}
                  </strong>
                </div>
                {viewingDoctorProfile.address && (
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)', display: 'block' }}>Cabinet / Adresse</span>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={14} /> {viewingDoctorProfile.address}
                    </strong>
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.5rem' }}>À propos</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                  {viewingDoctorProfile.bio || `Dr. ${viewingDoctorProfile.name} est un spécialiste en ${viewingDoctorProfile.specialty} engagé à fournir d'excellents soins de santé.`}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button
                  type="button"
                  onClick={() => setViewingDoctorProfile(null)}
                  className="btn-secondary"
                  style={{ flex: 1, padding: '0.75rem' }}
                >
                  Fermer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    selectDoctor(viewingDoctorProfile)
                    setViewingDoctorProfile(null)
                    setTab('book')
                  }}
                  className="btn-primary"
                  style={{ flex: 1, padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <CalendarDays size={16} /> Prendre Rendez-vous
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
