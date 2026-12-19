import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { loginSuccess } from '../store/authSlice';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/users/register', form);
      const { token, ...user } = res.data;
      dispatch(loginSuccess({ token, user }));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Serveur injoignable');
    }
  };

  return (
    <form onSubmit={submit}>
      <h2>Inscription</h2>
      <input name="name" placeholder="Nom" onChange={change} required />
      <input name="email" type="email" placeholder="Email" onChange={change} required />
      <input name="password" type="password" placeholder="Mot de passe (6 caractères min.)" minLength={6} onChange={change} required />
      <button>S'inscrire</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}