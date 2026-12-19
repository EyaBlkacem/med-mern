import { useState, useEffect } from 'react';
import api from '../services/api';
import Carte from '../components/Carte';

const noms = {
  nbPatients: 'Patients',
  nbMedecins: 'Médecins',
  nbRendezVous: 'Rendez-vous',
  nbEnAttente: 'En attente',
  nbConsultations: 'Consultations'
};

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/stats').then((res) => setData(res.data)).catch(() => {});
  }, []);

  if (!data) return <p>Chargement...</p>;

  return (
    <>
      <h2>Tableau de bord</h2>
      {Object.entries(data).map(([cle, valeur]) => (
        <Carte key={cle} titre={noms[cle]}>
          <p className="chiffre">{valeur}</p>
        </Carte>
      ))}
    </>
  );
}