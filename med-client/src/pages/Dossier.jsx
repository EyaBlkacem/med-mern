import { useState, useEffect } from 'react';
import api from '../services/api';

const noms = {
  dateNaissance: 'Date de naissance',
  telephone: 'Téléphone',
  groupeSanguin: 'Groupe sanguin',
  allergies: 'Allergies (séparées par une virgule)',
  antecedents: 'Antécédents'
};

export default function Dossier() {
  const [form, setForm] = useState({ dateNaissance: '', telephone: '', groupeSanguin: '', allergies: '', antecedents: '' });
  const [existe, setExiste] = useState(false);
  const [message, setMessage] = useState('');
  const [succes, setSucces] = useState(false);

  useEffect(() => {
    api.get('/dossiers/me')
      .then(({ data }) => {
        setExiste(true);
        setForm({
          dateNaissance: data.dateNaissance.slice(0, 10),
          telephone: data.telephone || '',
          groupeSanguin: data.groupeSanguin || '',
          allergies: data.allergies.join(', '),
          antecedents: data.antecedents || ''
        });
      })
      .catch((err) => {
        // 404 = pas encore de dossier : ce n'est pas une erreur à afficher
        if (err.response?.status !== 404) setMessage(err.response?.data?.message || 'Erreur');
      });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      ...form,
      groupeSanguin: form.groupeSanguin || undefined,
      allergies: form.allergies.split(',').map((a) => a.trim()).filter(Boolean)
    };
    try {
      if (existe) await api.put('/dossiers/me', body);
      else await api.post('/dossiers', body);
      setExiste(true);
      setSucces(true);
      setMessage('Dossier enregistré avec succès');
    } catch (err) {
      setSucces(false);
      setMessage(err.response?.data?.message || 'Erreur');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <form onSubmit={submit}>
      <h2>Mon dossier</h2>
      {message && <p className={succes ? 'success' : 'error'}>{message}</p>}
      {Object.keys(form).map((c) => (
        <label key={c}>{noms[c]}
          <input type={c === 'dateNaissance' ? 'date' : 'text'} value={form[c]} onChange={(e) => setForm({ ...form, [c]: e.target.value })} />
        </label>
      ))}
      <button>Enregistrer</button>
    </form>
  );
}