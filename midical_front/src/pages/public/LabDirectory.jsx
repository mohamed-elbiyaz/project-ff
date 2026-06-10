import { Link } from 'react-router-dom'
import { Microscope } from 'lucide-react'

export default function LabDirectory() {
  const labs = [
    { id: 1, name: "Labo Al Hayat", analyses: "Bilan sanguin, PCR COVID", phone: "04 44 55 66 77", city: "Casablanca" },
    { id: 2, name: "Laboratoire BioLab", analyses: "Test sanguin, Urine, Cholestérol", phone: "05 22 33 44 55", city: "Tanger" }
  ]

  return (
    <>
      <h1 className="pub-page-title">Laboratoires d'Analyses</h1>
      
      <div className="pub-list">
        {labs.map(l => (
          <div className="pub-list-card" key={l.id}>
            <div className="pub-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--teal-light)', color: 'var(--teal)' }}>
              <Microscope size={28} />
            </div>
            <div className="pub-card-info">
              <h3>{l.name}</h3>
              <p>Analyses: {l.analyses}</p>
              <p>{l.city} | {l.phone}</p>
            </div>
            <div className="pub-card-action">
              <Link to={`/lab/${l.id}`} className="btn-outline">Voir Profil</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
