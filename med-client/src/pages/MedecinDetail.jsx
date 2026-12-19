import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import api from '../services/api';
import { showToast } from '../store/uiSlice';

export default function MedecinDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAdmin = useSelector((state) => state.auth.user?.role === 'admin');
  const [medecin, setMedecin] = useState(null);
  const [error, setError] = useState('');
  const [rdv, setRdv] = useState({ date: '', heure: '', motif: '' });

  useEffect(() => {
    api.get(`/medecins/${id}`)
      .then((res) => setMedecin(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Erreur'));
  }, [id]);

  const reserver = async (e) => {
    e.preventDefault();
    try {
      await api.post('/rendezvous', { medecinId: id, ...rdv });
      dispatch(showToast('Rendez-vous réservé'));
      navigate('/mes-rendezvous');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    }
  };

  const supprimer = async () => {
    try {
      await api.delete(`/medecins/${id}`);
      dispatch(showToast('Médecin supprimé'));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    }
  };

  if (error && !medecin) return <p className="error">{error}</p>;
  if (!medecin) return <p>Chargement...</p>;

  return (
    <>
      <h2>{medecin.nom}</h2>
      {error && <p className="error">{error}</p>}
      <article>
        <b>{medecin.specialite}</b>
        <p>Téléphone : {medecin.telephone}</p>
        <div className="actions">
          <button className="secondaire" onClick={() => navigate('/')}>Retour</button>
          {isAdmin && <button className="danger" onClick={supprimer}>Supprimer</button>}
        </div>
      </article>
      {!isAdmin && (
        <form onSubmit={reserver}>
          <h3>Prendre rendez-vous</h3>
          <input type="date" required onChange={(e) => setRdv({ ...rdv, date: e.target.value })} />
          <input type="time" required onChange={(e) => setRdv({ ...rdv, heure: e.target.value })} />
          <input placeholder="Motif" required onChange={(e) => setRdv({ ...rdv, motif: e.target.value })} />
          <button>Réserver</button>
        </form>
      )}
    </>
  );
}