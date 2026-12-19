import { useState, useEffect } from 'react';
import api from '../services/api';
import Carte from '../components/Carte';

const statuts = { en_attente: 'En attente', confirme: 'Confirmé', annule: 'Annulé', termine: 'Terminé' };
const tons = { en_attente: 'warn', confirme: 'ok', annule: 'err', termine: '' };

export default function AdminRendezVous() {
  const [data, setData] = useState([]);
  const [error, setError] = useState('');
  const [choisi, setChoisi] = useState(null);
  const [statutActif, setStatutActif] = useState('tous');
  const [loadingAI, setLoadingAI] = useState(false);
  const [form, setForm] = useState({ diagnostic: '', traitement: '', notes: '' });
  const erreur = (err) => setError(err.response?.data?.message || 'Erreur');
  const load = () => api.get('/rendezvous').then((res) => setData(res.data.rendezVous)).catch(erreur);
  useEffect(() => { load(); }, []);

  const statut = (id, s) => api.put(`/rendezvous/${id}/statut`, { statut: s }).then(load).catch(erreur);

  // Assistant Gemini : l'intercepteur Axios ajoute le JWT automatiquement
  const genererNotes = async () => {
    if (!form.diagnostic.trim()) return setError('Saisissez d\'abord un diagnostic.');
    try {
      setError('');
      setLoadingAI(true);
      const res = await api.post('/ai/draft', { diagnostic: form.diagnostic });
      setForm({ ...form, notes: res.data.notes });
    } catch (err) {
      erreur(err);
    } finally {
      setLoadingAI(false);
    }
  };

  const enregistrer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/consultations', {
        ...form,
        rendezVousId: choisi,
        traitement: form.traitement.split(',').map((t) => t.trim()).filter(Boolean)
      });
      setChoisi(null);
      setForm({ diagnostic: '', traitement: '', notes: '' });
      load();
    } catch (err) { erreur(err); }
  };

  // Filtrage instantané côté client (sans recharger)
  const affiches = statutActif === 'tous' ? data : data.filter((r) => r.statut === statutActif);

  return (
    <>
          <h2>Rendez-vous de mes patients</h2>
      {error && <p className="error">{error}</p>}
      <div className="filtres">
        {['tous', ...Object.keys(statuts)].map((s) => (
          <button key={s} className={statutActif === s ? '' : 'secondaire'} onClick={() => setStatutActif(s)}>
            {s === 'tous' ? 'Tous' : statuts[s]}
          </button>
        ))}
      </div>
      {affiches.length === 0 && <p>Aucun rendez-vous.</p>}
      {affiches.map((r) => (
        <Carte key={r._id} titre={`${r.patient?.name} → ${r.medecin?.nom}`} etiquette={statuts[r.statut]} ton={tons[r.statut]}>
          <p>{new Date(r.date).toLocaleDateString('fr-FR', { timeZone: 'UTC' })} à {r.heure}</p>
          {['en_attente', 'confirme'].includes(r.statut) && (
            <div className="actions">
              <button onClick={() => statut(r._id, 'confirme')}>Confirmer</button>
              <button className="secondaire" onClick={() => setChoisi(r._id)}>Consultation</button>
              <button className="danger" onClick={() => statut(r._id, 'annule')}>Annuler</button>
            </div>
          )}
          {choisi === r._id && (
            <form onSubmit={enregistrer}>
              {['diagnostic', 'traitement', 'notes'].map((c) => (
                <input key={c} placeholder={c} value={form[c]} onChange={(e) => setForm({ ...form, [c]: e.target.value })} />
              ))}
              <button type="button" className="secondaire" onClick={genererNotes} disabled={loadingAI}>
                {loadingAI ? 'Génération Gemini...' : 'Générer les notes (Gemini)'}
              </button>
              <button>Enregistrer</button>
            </form>
          )}
        </Carte>
      ))}
    </>
  );
}