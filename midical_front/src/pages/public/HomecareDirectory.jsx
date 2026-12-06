import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { HeartPulse, Star, Search } from 'lucide-react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

export default function HomecareDirectory() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchProviders = (searchVal = '') => {
    setLoading(true)
    api.get('/public/homecares', { params: searchVal ? { q: searchVal } : {} })
      .then(res => {
        setProviders(res.data.providers || [])
      })
      .catch(() => {
        setProviders([])
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchProviders()
  }, [])

  const handleSearch = () => {
    fetchProviders(query)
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
      <h1 className="pub-page-title">Soins à Domicile</h1>
      
      <div className="pub-filter-bar">
        <input
          type="text"
          className="pub-search-field"
          placeholder="Nom ou zone de service (ex: Rabat)..."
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
          <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>Chargement des soignants...</p>
        </div>
      ) : providers.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--gray-500)', marginTop: '2rem' }}>
          Aucun prestataire de soins trouvé.
        </p>
      ) : (
        <div className="pub-list">
          {providers.map(p => (
            <div className="pub-list-card" key={p.id}>
              <div className="pub-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--orange-light)', color: 'var(--orange)' }}>
                <HeartPulse size={28} />
              </div>
              <div className="pub-card-info">
                <h3>{p.name}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)' }}>{p.description || "Aucune description fournie."}</p>
                {p.address && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>
                    Adresse : {p.address}
                  </p>
                )}
                <div className="rating" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                  <span style={{ display: 'inline-flex', gap: '2px' }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star 
                        key={i} 
                        size={14} 
                        style={{ 
                          fill: i < 4 ? '#fbbf24' : 'transparent', 
                          stroke: '#fbbf24' 
                        }} 
                      />
                    ))}
                  </span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--gray-600)', fontWeight: 'bold' }}>4.0</span>
                </div>
              </div>
              <div className="pub-card-action">
                <button className="btn-pub-primary" onClick={handleBooking}>Réserver</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
