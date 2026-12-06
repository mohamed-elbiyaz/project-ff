import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Microscope, Search, Phone, MapPin } from 'lucide-react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

export default function LabDirectory() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [laboratories, setLaboratories] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchLaboratories = (searchVal = '') => {
    setLoading(true)
    api.get('/public/laboratories', { params: searchVal ? { q: searchVal } : {} })
      .then(res => {
        setLaboratories(res.data.laboratories || [])
      })
      .catch(() => {
        setLaboratories([])
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchLaboratories()
  }, [])

  const handleSearch = () => {
    fetchLaboratories(query)
  }

  const handleBooking = () => {
    if (user && user.role?.name === 'patient') {
      navigate('/patient')
    } else {
      navigate('/login')
    }
  }

  return (
    <>
      <h1 className="pub-page-title">Laboratoires d'Analyses</h1>
      
      <div className="pub-filter-bar">
        <input
          type="text"
          className="pub-search-field"
          placeholder="Nom du laboratoire ou ville..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          style={{ flex: 1 }}
        />
        <button
          className="pub-search-btn"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
          onClick={handleSearch}
        >
          <Search size={16} /> Rechercher
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '30vh', flexDirection: 'column', gap: '1rem' }}>
          <div style={{
            width: '32px',
            height: '32px',
            border: '3px solid rgba(0,0,0,0.1)',
            borderTopColor: 'var(--primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} className="spinner-loader" />
          <style>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
            .spinner-loader {
              animation: spin 1s linear infinite;
            }
          `}</style>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>Chargement des laboratoires...</p>
        </div>
      ) : laboratories.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--gray-500)', marginTop: '2rem' }}>
          Aucun laboratoire trouvé.
        </p>
      ) : (
        <div className="pub-list">
          {laboratories.map(l => (
            <div className="pub-list-card" key={l.id}>
              <div className="pub-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--teal-light)', color: 'var(--teal)' }}>
                <Microscope size={28} />
              </div>
              <div className="pub-card-info">
                <h3>{l.name}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)' }}>{l.description || "Analyses médicales générales."}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--gray-500)' }}>
                  {l.address && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={12} /> {l.address}
                    </span>
                  )}
                  {l.phone && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Phone size={12} /> {l.phone}
                    </span>
                  )}
                </div>
              </div>
              <div className="pub-card-action">
                <button className="btn-pub-primary" onClick={handleBooking}>Commander Analyses</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
