import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Stethoscope, Star, Search } from 'lucide-react'
import api from '../../api/axios'

export default function DoctorDirectory() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [query, setQuery]   = useState(searchParams.get('q') || '')
  const [city, setCity]     = useState(searchParams.get('city') || '')
  const [spec, setSpec]     = useState('')
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchDoctors = () => {
    setLoading(true)
    const q = searchParams.get('q') || ''
    const c = searchParams.get('city') || ''
    const params = {}
    if (q) params.q = q
    if (c) params.city = c
    if (spec) params.specialty = spec

    api.get('/public/doctors', { params })
      .then(res => {
        setDoctors(res.data.doctors || [])
      })
      .catch(() => {
        setDoctors([])
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchDoctors()
  }, [searchParams, spec])

  const handleSearch = () => {
    const p = {}
    if (query.trim()) p.q = query.trim()
    if (city) p.city = city
    setSearchParams(p)
  }

  return (
    <>
      <h1 className="pub-page-title">Nos Médecins</h1>

      <div className="pub-filter-bar">
        <input
          type="text"
          className="pub-search-field"
          placeholder="Nom ou spécialité…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <select className="pub-search-field" value={city} onChange={e => setCity(e.target.value)}>
          <option value="">Toutes les villes</option>
          <option value="Casablanca">Casablanca</option>
          <option value="Rabat">Rabat</option>
          <option value="Tanger">Tanger</option>
          <option value="Marrakech">Marrakech</option>
          <option value="Fès">Fès</option>
        </select>
        <select className="pub-search-field" value={spec} onChange={e => setSpec(e.target.value)}>
          <option value="">Toutes les spécialités</option>
          <option value="Cardiologue">Cardiologue</option>
          <option value="Médecin Généraliste">Médecin Généraliste</option>
          <option value="Dermatologue">Dermatologue</option>
          <option value="Pédiatre">Pédiatre</option>
        </select>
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
          <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>Chargement des médecins...</p>
        </div>
      ) : doctors.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--gray-500)', marginTop: '2rem' }}>
          Aucun médecin trouvé pour votre recherche.
        </p>
      ) : (
        <div className="pub-list">
          {doctors.map(d => (
            <div className="pub-list-card" key={d.id}>
              <div className="pub-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                <Stethoscope size={28} />
              </div>
              <div className="pub-card-info">
                <h3>Dr. {d.name} | {d.specialty}</h3>
                <div className="rating" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                  <span style={{ display: 'inline-flex', gap: '2px' }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        style={{
                          fill: i < 4 ? '#fbbf24' : 'transparent', // Default rating of 4 for UI visual completeness
                          stroke: '#fbbf24'
                        }}
                      />
                    ))}
                  </span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--gray-600)', fontWeight: 'bold' }}>4.0</span>
                </div>
                <p>{d.address || 'Adresse non spécifiée'}</p>
              </div>
              <div className="pub-card-action">
                <Link to={`/doctor/${d.id}`} className="btn-outline">Voir Profil</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
