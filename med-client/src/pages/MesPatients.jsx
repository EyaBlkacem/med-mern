import { useState, useEffect } from 'react';
import api from '../services/api';
import Carte from '../components/Carte';

export default function MesPatients() {
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState('');

  // Relation N:N : l'API renvoie les patients du médecin connecté (populate)
  useEffect(() => {
    api.get('/medecins/me/patients')
      .then((res) => setPatients(res.data.patients))
      .catch((err) => setError(err.response?.data?.message || 'Erreur'));
  }, []);

  return (
    <>
      <h2>Mes patients</h2>
      {error && <p className="error">{error}</p>}
      {!error && patients.length === 0 && <p>Aucun patient suivi pour le moment.</p>}
      {patients.map((p) => (
        <Carte key={p._id} titre={p.name}>
          <p>{p.email}</p>
        </Carte>
      ))}
    </>
  );
}