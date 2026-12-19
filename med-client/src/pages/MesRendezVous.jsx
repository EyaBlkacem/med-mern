import { useState, useEffect } from 'react';
import api from '../services/api';
import Carte from '../components/Carte';

const statuts = { en_attente: 'En attente', confirme: 'Confirmé', annule: 'Annulé', termine: 'Terminé' };
const tons = { en_attente: 'warn', confirme: 'ok', annule: 'err', termine: '' };

export default function MesRendezVous() {
  const [data, setData] = useState([]);
  const [error, setError] = useState('');
  const erreur = (err) => setError(err.response?.data?.message || 'Erreur');
  const load = () => api.get('/rendezvous/my-rendezvous').then((res) => setData(res.data.rendezVous)).catch(erreur);
  useEffect(() => { load(); }, []);

  const annuler = (id) => api.put(`/rendezvous/${id}/annuler`).then(load).catch(erreur);

  return (
    <>
      <h2>Mes rendez-vous</h2>
      {error && <p className="error">{error}</p>}
      {data.map((r) => (
        <Carte key={r._id} titre={r.medecin?.nom} etiquette={statuts[r.statut]} ton={tons[r.statut]}>
          <p>{new Date(r.date).toLocaleDateString('fr-FR', { timeZone: 'UTC' })} à {r.heure}</p>
          <p>Motif : {r.motif}</p>
          {['en_attente', 'confirme'].includes(r.statut) && (
            <div className="actions">
              <button className="danger" onClick={() => annuler(r._id)}>Annuler</button>
            </div>
          )}
        </Carte>
      ))}
    </>
  );
}