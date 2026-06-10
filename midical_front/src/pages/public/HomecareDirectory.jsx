import { Link } from 'react-router-dom'
import { HeartPulse, Star } from 'lucide-react'

export default function HomecareDirectory() {
  const providers = [
    { id: 1, name: "Infirmier Youssef El Amrani", desc: "Injections, Pansements, Suivi", rating: 4.8, city: "Rabat" }
  ]

  return (
    <>
      <h1 className="pub-page-title">Soins à Domicile</h1>
      
      <div className="pub-filter-bar">
        <select className="pub-search-field"><option>Type de soin</option></select>
        <select className="pub-search-field"><option>Adresse</option></select>
        <input type="date" className="pub-search-field" />
        <button className="pub-search-btn">Demander Soins</button>
      </div>

      <div className="pub-list">
        {providers.map(p => (
          <div className="pub-list-card" key={p.id}>
            <div className="pub-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--orange-light)', color: 'var(--orange)' }}>
              <HeartPulse size={28} />
            </div>
            <div className="pub-card-info">
              <h3>{p.name}</h3>
              <p>{p.desc}</p>
              <div className="rating" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                <span style={{ display: 'inline-flex', gap: '2px' }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star 
                      key={i} 
                      size={14} 
                      style={{ 
                        fill: i < Math.round(p.rating) ? '#fbbf24' : 'transparent', 
                        stroke: '#fbbf24' 
                      }} 
                    />
                  ))}
                </span>
                <span style={{ fontSize: '0.9rem', color: 'var(--gray-600)', fontWeight: 'bold' }}>{p.rating}</span>
              </div>
            </div>
            <div className="pub-card-action">
              <Link to={`/homecare/${p.id}`} className="btn-pub-primary" style={{display: 'inline-block'}}>Réserver</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
