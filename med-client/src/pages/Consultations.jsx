import { useState, useEffect } from 'react';
import api from '../services/api';
import Carte from '../components/Carte';

export default function Consultations({ url }) {
  const [data, setData] = useState([]);
  const [error, setError] = useState('');
  const [explication, setExplication] = useState(null);
  const [loadingId, setLoadingId] = useState(null);

  useEffect(() => {
    api.get(url).then((res) => setData(res.data.consultations)).catch(() => setError('Erreur de chargement'));
  }, [url]);

  // Gemini renvoie du JSON structuré : { points: [...] }
  const expliquer = async (c) => {
    try {
      setError('');
      setLoadingId(c._id);
      const res = await api.post('/ai/explain', {
        diagnostic: c.diagnostic,
        traitement: c.traitement,
        notes: c.notes
      });
      setExplication({ id: c._id, points: res.data.points });
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur assistant Gemini');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <>
      <h2>Consultations</h2>
      {error && <p className="error">{error}</p>}
      {data.map((c) => (
        <Carte key={c._id} titre={c.diagnostic}>
          <p>Médecin : {c.medecin?.nom}</p>
          {c.patient?.name && <p>Patient : {c.patient.name}</p>}
          <p>Traitement : {c.traitement.join(', ')}</p>
          <p>Notes : {c.notes}</p>
          <div className="actions">
            <button className="secondaire" onClick={() => expliquer(c)} disabled={loadingId === c._id}>
              {loadingId === c._id ? 'Analyse en cours...' : 'Expliquer en mots simples'}
            </button>
          </div>
          {explication?.id === c._id && (
            <div className="patients">
              <ul>
                {explication.points.map((pt, i) => <li key={i}>{pt}</li>)}
              </ul>
              <p className="info">Explication générée par IA, à titre informatif.</p>
            </div>
          )}
        </Carte>
      ))}
    </>
  );
}