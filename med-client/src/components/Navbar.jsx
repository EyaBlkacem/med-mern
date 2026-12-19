import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { token, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const quitter = () => {
    dispatch(logout());
    navigate('/login');
  };

  const entete = (
    <div className="brand">
      <b>MediCare</b>
      <button className="theme" onClick={toggleTheme} title={theme === 'light' ? 'Mode sombre' : 'Mode clair'} aria-label="Changer de thème">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {theme === 'light'
            ? <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}
        </svg>
      </button>
    </div>
  );

  if (!token) {
    return (
      <nav>
        {entete}
        <NavLink to="/login">Connexion</NavLink>
        <NavLink to="/register">Inscription</NavLink>
      </nav>
    );
  }

  return (
    <nav>
      {entete}
      {user?.role === 'admin' && (
        <>
          <NavLink to="/">Médecins</NavLink>
          <NavLink to="/admin/stats">Tableau de bord</NavLink>
        </>
      )}
      {user?.role === 'medecin' && (
        <>
          <NavLink to="/medecin/rendezvous">Rendez-vous</NavLink>
          <NavLink to="/medecin/patients">Mes patients</NavLink>
          <NavLink to="/medecin/consultations">Consultations</NavLink>
        </>
      )}
      {user?.role === 'user' && (
        <>
          <NavLink to="/">Médecins</NavLink>
          <NavLink to="/mes-rendezvous">Mes rendez-vous</NavLink>
          <NavLink to="/dossier">Mon dossier</NavLink>
          <NavLink to="/mes-consultations">Mes consultations</NavLink>
        </>
      )}
      <button className="logout" onClick={quitter}>Déconnexion</button>
    </nav>
  );
}