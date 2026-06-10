import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Stethoscope, Cross, MapPin, Star } from 'lucide-react'

export default function DoctorProfile() {
  const [tab, setTab] = useState('about')
  const navigate = useNavigate()

  const handleBooking = () => {
    // In a real app, this would check if the user is logged in
    // For now, redirect to login so they can book from patient dashboard
    navigate('/login')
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
            <h1>Dr. Ahmed El Idrissi</h1>
            <p style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Cross size={14} /> Cardiologue
            </p>
            <p style={{marginTop: '0.5rem', display: 'flex', gap: '1rem', alignItems: 'center'}}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <MapPin size={14} /> Casablanca | Clinique Al Amal
              </span>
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
              <p>
                Ancien médecin spécialiste de l'Hôpital Militaire, expert en cardiologie interventionnelle. 
                Offre des consultations pour le suivi régulier et les urgences cardiaques.
              </p>
              
              <h3 style={{marginTop: '2rem'}}>Horaires</h3>
              <p>Lundi - Vendredi: 9h - 17h</p>
            </div>
          )}

          {tab === 'schedule' && (
            <div className="pub-content-card">
              <h3>Horaires</h3>
              <p>Lundi - Vendredi: 9h - 17h</p>
              <p>Samedi: 9h - 13h</p>
              <p>Dimanche: Fermé</p>
            </div>
          )}
        </div>

        {/* Right Column - Booking Widget */}
        <div>
          <div className="pub-content-card booking-widget">
            <h3>Prendre Rendez-vous</h3>
            
            <div className="booking-calendar" style={{marginTop: '1.5rem'}}>
              <div className="booking-day header">Lu</div>
              <div className="booking-day header">Ma</div>
              <div className="booking-day header">Me</div>
              <div className="booking-day header">Je</div>
              <div className="booking-day header">Ve</div>
              <div className="booking-day header">Sa</div>
              <div className="booking-day header">Di</div>
              
              <div className="booking-day disabled">1</div>
              <div className="booking-day disabled">2</div>
              <div className="booking-day disabled">3</div>
              <div className="booking-day disabled">4</div>
              <div className="booking-day disabled">5</div>
              <div className="booking-day disabled">6</div>
              <div className="booking-day disabled">7</div>
              
              <div className="booking-day">8</div>
              <div className="booking-day active">9</div>
              <div className="booking-day">10</div>
              <div className="booking-day">11</div>
              <div className="booking-day">12</div>
              <div className="booking-day">13</div>
              <div className="booking-day disabled">14</div>
              
              <div className="booking-day">15</div>
              <div className="booking-day">16</div>
              <div className="booking-day">17</div>
              <div className="booking-day">18</div>
              <div className="booking-day">19</div>
              <div className="booking-day">20</div>
              <div className="booking-day disabled">21</div>
            </div>
            
            <button className="btn-pub-primary" style={{width: '100%', padding: '0.8rem'}} onClick={handleBooking}>
              Réserver (via compte)
            </button>
            <p style={{fontSize: '0.8rem', color: 'var(--pub-text-light)', marginTop: '0.5rem'}}>
              Vous devez être connecté pour réserver.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
