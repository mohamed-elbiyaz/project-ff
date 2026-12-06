import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Stethoscope, Cross, MapPin, Star, Phone, Clock } from 'lucide-react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'

export default function DoctorProfile() {
  const { id } = useParams()
  const { user } = useAuth()
  const [tab, setTab] = useState('about')
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    api.get(`/public/doctors/${id}`)
      .then(res => {
        setDoctor(res.data.doctor)
      })
      .catch(err => {
        console.error('Error fetching doctor profile:', err)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [id])

  const handleBooking = () => {
    if (user && user.role?.name === 'patient') {
      // If logged in as patient, redirect to patient dashboard with state to pre-select this doctor
      navigate('/patient', { state: { tab: 'book', doctor } })
    } else {
      // Otherwise redirect to login
      navigate('/login')
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '1rem' }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid rgba(0,0,0,0.1)',
          borderTopColor: 'var(--primary, #0076fe)',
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
        <p style={{ color: 'var(--gray-500)' }}>Chargement du profil...</p>
      </div>
    )
  }

  if (!doctor) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
        <h2>Médecin introuvable</h2>
        <p style={{ color: 'var(--gray-500)', marginTop: '0.5rem' }}>Le profil que vous cherchez n'existe pas ou n'est plus actif.</p>
        <Link to="/doctors" className="btn-pub-primary" style={{ display: 'inline-block', marginTop: '1.5rem', textDecoration: 'none' }}>
          Retourner à la recherche
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="pub-profile-header">
        <div className="pub-cover">
          <img src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=2053&auto=format&fit=crop" alt="Clinic cover" />
        </div>
        <div className="pub-profile-info">
          <div className="pub-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Stethoscope size={48} />
          </div>
          <div className="pub-profile-details">
            <h1>Dr. {doctor.name}</h1>
            <p style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Cross size={14} /> {doctor.specialty}
            </p>
            <p style={{marginTop: '0.5rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap'}}>
              {doctor.address && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                  <MapPin size={14} /> {doctor.address}
                </span>
              )}
              {doctor.phone && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Phone size={14} /> {doctor.phone}
                </span>
              )}
              <span style={{color: '#F59E0B', display: 'inline-flex', alignItems: 'center', gap: '0.25rem'}}>
                <Star size={14} style={{ fill: '#F59E0B', stroke: '#F59E0B' }} /> 4.8
              </span>
            </p>
          </div>
        </div>
        <div className="pub-profile-tabs">
          <button className={tab === 'about' ? 'active' : ''} onClick={() => setTab('about')}>À propos</button>
          <button className={tab === 'schedule' ? 'active' : ''} onClick={() => setTab('schedule')}>Horaires</button>
        </div>
      </div>

      <div className="pub-profile-layout">
        {/* Left Column */}
        <div>
          {tab === 'about' && (
            <div className="pub-content-card">
              <h3>À propos</h3>
              <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                {doctor.bio || `Dr. ${doctor.name} est un spécialiste en ${doctor.specialty} engagé à fournir d'excellents soins de santé à ses patients.`}
              </p>
              
              <h3 style={{marginTop: '2rem'}}>Horaires de consultation</h3>
              {doctor.available_from && doctor.available_to ? (
                <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={16} /> Lundi - Vendredi: {doctor.available_from.substring(0, 5)} - {doctor.available_to.substring(0, 5)}
                </p>
              ) : (
                <p>Horaires non configurés.</p>
              )}
            </div>
          )}

          {tab === 'schedule' && (
            <div className="pub-content-card">
              <h3>Horaires détaillés</h3>
              {doctor.available_from && doctor.available_to ? (
                <>
                  <p>Lundi - Vendredi: {doctor.available_from.substring(0, 5)} - {doctor.available_to.substring(0, 5)}</p>
                  <p>Samedi - Dimanche: Fermé</p>
                </>
              ) : (
                <p>Non disponible pour le moment.</p>
              )}
            </div>
          )}
        </div>

        {/* Right Column - Booking Widget */}
        <div>
          <div className="pub-content-card booking-widget">
            <h3>Prendre Rendez-vous</h3>
            
            <div style={{ margin: '1rem 0', padding: '0.75rem', background: 'var(--surface-hover)', borderRadius: '8px', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-light)' }}>Tarif de consultation:</span>
                <strong style={{ color: 'var(--primary)' }}>{doctor.consultation_fee ? `${doctor.consultation_fee} MAD` : '—'}</strong>
              </div>
              {doctor.available_from && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-light)' }}>Disponibilité:</span>
                  <span>{doctor.available_from.substring(0, 5)} - {doctor.available_to.substring(0, 5)}</span>
                </div>
              )}
            </div>
            
            <button className="btn-pub-primary" style={{width: '100%', padding: '0.8rem'}} onClick={handleBooking}>
              Réserver une consultation
            </button>
            <p style={{fontSize: '0.8rem', color: 'var(--pub-text-light)', marginTop: '0.5rem', textAlign: 'center'}}>
              {user ? 'Vous serez redirigé(e) vers votre espace patient pour planifier le rendez-vous.' : 'Vous devez être connecté(e) pour réserver.'}
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
