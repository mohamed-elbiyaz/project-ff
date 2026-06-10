import { Link } from 'react-router-dom'
import { Stethoscope, Star } from 'lucide-react'

export default function DoctorDirectory() {
  const doctors = [
    { id: 1, name: "Dr. Ahmed El Idrissi", spec: "Cardiologue", rating: 4, clinic: "Clinique Al Amal", city: "Casablanca" },
    { id: 2, name: "Dr. Sara Benali", spec: "Médecin Généraliste", rating: 5, clinic: "Cabinet Médical", city: "Rabat" }
  ]

  return (
    <>
      <h1 className="pub-page-title">Nos Médecins</h1>
      
      <div className="pub-filter-bar">
        <select className="pub-search-field"><option>SPÉCIALITÉ</option></select>
        <select className="pub-search-field"><option>VILLE</option></select>
        <select className="pub-search-field"><option>DISPONIBILITÉ</option></select>
      </div>

      <div className="pub-list">
        {doctors.map(d => (
          <div className="pub-list-card" key={d.id}>
            <div className="pub-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
              <Stethoscope size={28} />
            </div>
            <div className="pub-card-info">
              <h3>{d.name} | {d.spec}</h3>
              <div className="rating" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                <span style={{ display: 'inline-flex', gap: '2px' }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star 
                      key={i} 
                      size={14} 
                      style={{ 
                        fill: i < d.rating ? '#fbbf24' : 'transparent', 
                        stroke: '#fbbf24' 
                      }} 
                    />
                  ))}
                </span>
                <span style={{ fontSize: '0.9rem', color: 'var(--gray-600)', fontWeight: 'bold' }}>{d.rating}</span>
              </div>
              <p>{d.city} | {d.clinic}</p>
            </div>
            <div className="pub-card-action">
              <Link to={`/doctor/${d.id}`} className="btn-outline">Voir Profil</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
