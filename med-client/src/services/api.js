import axios from 'axios';
import { store } from '../store/store';
import { logout } from '../store/authSlice';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
});

// Intercepteur de requête : ajoute le JWT automatiquement
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Intercepteur de réponse : 401 (jeton expiré) => déconnexion automatique
// (sauf à la connexion, où un 401 veut dire "mauvais mot de passe")
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('/users/login')) {
      store.dispatch(logout());
    }
    return Promise.reject(err);
  }
);

export default api;