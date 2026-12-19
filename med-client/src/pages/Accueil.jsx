import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Medecins from './Medecins';

// Page d'accueil selon le rôle : le médecin arrive directement sur ses rendez-vous
export default function Accueil() {
  const role = useSelector((state) => state.auth.user?.role);
  if (role === 'medecin') return <Navigate to="/medecin/rendezvous" replace />;
  return <Medecins />;
}