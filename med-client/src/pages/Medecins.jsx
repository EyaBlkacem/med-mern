import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { showToast } from '../store/uiSlice';

const champs = [
  { nom: 'nom', placeholder: 'Nom du médecin', type: 'text', requis: true },
  { nom: 'specialite', placeholder: 'Spécialité', type: 'text', requis: true },
  { nom: 'telephone', placeholder: 'Téléphone (8 chiffres)', type: 'text', requis: false },
  { nom: 'email', placeholder: 'Email de connexion du médecin', type: 'email', requis: true },
  { nom: 'password', placeholder: 'Mot de passe (6 caractères min.)', type: 'password', requis: true }
];
const vide = { nom: '', specialite: '', telephone: '', email: '', password: '' };

export default function Medecins() {
  const isAdmin = useSelector((state) => state.auth.user?.role === 'admin');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [choisi, setChoisi] = useState(null);
  const [vus, setVus] = useState(null);
  const [rdv, setRdv] = useState({ date: '', heure: '', motif: '' });
  const [med, setMed] = useState(vide);
  const erreur = (err) => setMessage(err.response?.data?.message || 'Erreur');

  const load = () =>
    api.get('/medecins').then((res) => setData(res.data.medecins)).catch(erreur).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const reserver = async (e) => {
    e.preventDefault();
    try {
      await api.post('/rendezvous', { medecinId: choisi._id, ...rdv });
      dispatch(showToast('Rendez-vous réservé'));
      navigate('/mes-rendezvous');
    } catch (err) { erreur(err); }
  };

  // Admin : crée la fiche du médecin ET son compte de connexion
  const ajouter = async (e) => {
    e.preventDefault();
    try {
      setMessage('');
      await api.post('/medecins', med);
      setMed(vide);
      dispatch(showToast('Médecin ajouté'));
      load();
    } catch (err) { erreur(err); }
  };

  const supprimer = (id) =>
    api.delete(`/medecins/${id}`)
      .then(() => {
        dispatch(showToast('Médecin supprimé'));
        load();
      })
      .catch(erreur);

  // Relation N:N : patients du médecin (populate côté API)
  const voirPatients = (id) =>
    api.get(`/medecins/${id}/patients`)
      .then((res) => setVus({ id, liste: res.data.patients }))
      .catch(erreur);

  if (loading) return <p>Chargement...</p>;

  return (
    <>
      <h2>Médecins</h2>
      {message && <p className="error">{message}</p>}
      {isAdmin && (
        <form onSubmit={ajouter}>
          <h3>Ajouter un médecin</h3>
          {champs.map((c) => (
            <input
              key={c.nom}
              type={c.type}
              placeholder={c.placeholder}
              required={c.requis}
              value={med[c.nom]}
              onChange={(e) => setMed({ ...med, [c.nom]: e.target.value })}
            />
          ))}
          <button>Ajouter</button>
        </form>
      )}
      {data.map((m) => (
        <article key={m._id}>
          <div className="carte-tete">
            <span className="avatar">{m.nom.charAt(0).toUpperCase()}</span>
            <div>
              <b>{m.nom}</b>
              <span className="badge">{m.specialite}</span>
            </div>
          </div>
          {m.telephone && <p className="info">Tél. {m.telephone}</p>}
          <div className="actions">
            <button className="secondaire" onClick={() => navigate(`/medecins/${m._id}`)}>Détails</button>
            {isAdmin ? (
              <>
                <button className="secondaire" onClick={() => voirPatients(m._id)}>Ses patients</button>
                <button className="danger" onClick={() => supprimer(m._id)}>Supprimer</button>
              </>
            ) : (
              <button onClick={() => setChoisi(m)}>Prendre rendez-vous</button>
            )}
          </div>
          {vus?.id === m._id && (
            <div className="patients">
              {vus.liste.length === 0
                ? <p>Aucun patient suivi</p>
                : vus.liste.map((p) => <p key={p._id}>{p.name} · {p.email}</p>)}
            </div>
          )}
        </article>
      ))}
      {choisi && (
        <form onSubmit={reserver}>
          <h3>Rendez-vous avec {choisi.nom}</h3>
          <input type="date" required onChange={(e) => setRdv({ ...rdv, date: e.target.value })} />
          <input type="time" required onChange={(e) => setRdv({ ...rdv, heure: e.target.value })} />
          <input placeholder="Motif" required onChange={(e) => setRdv({ ...rdv, motif: e.target.value })} />
          <button>Réserver</button>
        </form>
      )}
    </>
  );
}