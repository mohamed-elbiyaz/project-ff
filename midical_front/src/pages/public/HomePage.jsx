import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Cross, ArrowRight, CheckCircle } from 'lucide-react'

export default function HomePage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchCity, setSearchCity] = useState('')

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (searchQuery.trim()) params.set('q', searchQuery.trim())
    if (searchCity) params.set('city', searchCity)
    navigate(`/doctors?${params.toString()}`)
  }
  const categories = [
    { name: "Tout", path: "/", active: true },
    { name: "Mon Médecin", path: "/doctors" },
    { name: "Laboratoires", path: "/laboratories" },
    { name: "Soins à Domicile", path: "/homecare" },
  ]

  const vitrines = [
    {
      id: 1,
      title: "Cabinet de gynécologie obstétrique Dr ANIBA Jihane",
      views: "9093 vues",
      img: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=600",
      path: "/doctor/1"
    },
    {
      id: 2,
      title: "Professeur Abdellatif Janane",
      views: "3042 vues",
      img: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=600",
      path: "/doctor/2"
    },
    {
      id: 3,
      title: "Cabinet Dr Khadija Lazrak de Dermatologie",
      views: "2289 vues",
      img: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?q=80&w=600",
      path: "/doctors"
    },
    {
      id: 4,
      title: "Centre d'Hémodialyse El Jawhara",
      views: "2002 vues",
      img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=600",
      path: "/doctors"
    }
  ]

  const services = [
    {
      title: "Référencement de praticiens",
      desc: "Trouvez rapidement les professionnels de santé qui répondent à vos attentes.",
      img: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=300"
    },
    {
      title: "Prise de rendez-vous simplifiée",
      desc: "Réservez en ligne votre consultation en toute flexibilité.",
      img: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=300"
    },
    {
      title: "Téléconsultation",
      desc: "Accédez à des soins à distance grâce à un service sécurisé et pratique.",
      img: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=300"
    }
  ]

  return (
    <>
      {/* ── Hero Search Section ── */}
      <div className="pub-hero">
        <h1 className="search-title">Prenez RDV en un clic !</h1>
        <p className="search-subtitle">
          Trouvez un médecin, cabinet ou centre près de vous et réservez votre rendez-vous en ligne en quelques secondes.
        </p>
        
        <div className="pub-search-bar">
          <input 
            type="text" 
            className="pub-search-field" 
            placeholder="Nom, Spécialité (ex: Cardiologue, Généraliste)"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
          <select className="pub-search-field" value={searchCity} onChange={e => setSearchCity(e.target.value)}>
            <option value="">Tous les villes</option>
            <option value="Casablanca">Casablanca</option>
            <option value="Rabat">Rabat</option>
            <option value="Tanger">Tanger</option>
            <option value="Marrakech">Marrakech</option>
            <option value="Fès">Fès</option>
          </select>
          <button className="pub-search-btn" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }} onClick={handleSearch}>
            <Search size={18} /> Recherche
          </button>
        </div>

        {/* ── Category Pills ── */}
        <div className="pub-category-pills">
          {categories.map((c, i) => (
            <Link 
              key={i} 
              to={c.path} 
              className={`pub-cat-pill ${c.active ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Cross size={14} /> {c.name}
            </Link>
          ))}
        </div>
      </div>

      {/* ── Vitrines à Découvrir ── */}
      <h2 className="pub-section-title">Vitrines à découvrir</h2>
      <p className="pub-section-subtitle">Quelques vitrines sélectionnées pour vous</p>

      <div className="pub-vitrines-grid">
        {vitrines.map((v) => (
          <Link key={v.id} to={v.path} className="pub-vitrine-card">
            <div className="pub-vitrine-media">
              <img src={v.img} alt={v.title} loading="lazy" />
              <div className="pub-vitrine-overlay"></div>
              
              <div className="pub-vitrine-badge">
                <span className="badge">{v.views}</span>
              </div>

              <div className="pub-vitrine-content">
                <h3 className="pub-vitrine-title">{v.title}</h3>
                <div className="pub-vitrine-cta" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>Découvrir</span> <ArrowRight size={14} />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* ── Pourquoi Choisir Section ── */}
      <div className="pub-section-soft">
        <div className="pub-why-section">
          <div>
            <img 
              src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=600" 
              className="pub-why-image" 
              alt="Pourquoi choisir" 
            />
          </div>
          <div>
            <h2 className="pub-why-title">Pourquoi choisir RDV Médical ?</h2>

            <div className="pub-feature-line" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
              <CheckCircle size={20} className="lucide-inline" style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <span className="fw-bold">Sécurité optimale :</span> Vos données sont traitées en toute confidentialité grâce à un système de cryptage robuste.
              </div>
            </div>

            <div className="pub-feature-line" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
              <CheckCircle size={20} className="lucide-inline" style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <span className="fw-bold">Une utilisation sans effort :</span> Interface ergonomique, accessible depuis ordinateur, tablette et smartphone.
              </div>
            </div>

            <div className="pub-feature-line" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
              <CheckCircle size={20} className="lucide-inline" style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <span className="fw-bold">Un gain de temps précieux :</span> Réservez votre rendez-vous en ligne en quelques instants.
              </div>
            </div>

            <div className="pub-feature-line" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <CheckCircle size={20} className="lucide-inline" style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <span className="fw-bold">Des professionnels qualifiés :</span> Retrouvez des praticiens expérimentés et certifiés.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Services Section ── */}
      <div className="pub-services-grid">
        {services.map((s, i) => (
          <div key={i} className="pub-service-card">
            <img src={s.img} alt={s.title} />
            <h5>{s.title}</h5>
            <p>{s.desc}</p>
          </div>
        ))}
      </div>

      {/* ── Join Section ── */}
      <div className="pub-join-card">
        <h2>Rejoignez-nous !</h2>
        <p>
          Vous êtes un médecin ou un établissement de santé ? Rejoignez RendezMed pour mieux gérer vos consultations, demandes d'analyses ou de soins, et attirer de nouveaux patients en ligne.
        </p>
        <Link to="/register" className="pub-join-btn">
          Rejoignez-nous
        </Link>
      </div>
    </>
  )
}
