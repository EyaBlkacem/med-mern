import { Routes, Route } from 'react-router-dom';
import RootLayout from './components/RootLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Accueil from './pages/Accueil';
import MedecinDetail from './pages/MedecinDetail';
import MesRendezVous from './pages/MesRendezVous';
import Dossier from './pages/Dossier';
import Consultations from './pages/Consultations';
import AdminRendezVous from './pages/AdminRendezVous';
import MesPatients from './pages/MesPatients';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';

// Page réservée à tout utilisateur connecté, ou à certains rôles seulement
const prive = (page) => <ProtectedRoute>{page}</ProtectedRoute>;
const pour = (roles, page) => <ProtectedRoute roles={roles}>{page}</ProtectedRoute>;

function App() {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route index element={prive(<Accueil />)} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        {/* Patient (rôle user) */}
        <Route path="medecins/:id" element={pour(['user', 'admin'], <MedecinDetail />)} />
        <Route path="mes-rendezvous" element={pour(['user'], <MesRendezVous />)} />
        <Route path="dossier" element={pour(['user'], <Dossier />)} />
        <Route path="mes-consultations" element={pour(['user'], <Consultations key="my" url="/consultations/my-consultations" />)} />

        {/* Médecin */}
        <Route path="medecin/rendezvous" element={pour(['medecin'], <AdminRendezVous />)} />
        <Route path="medecin/patients" element={pour(['medecin'], <MesPatients />)} />
        <Route path="medecin/consultations" element={pour(['medecin'], <Consultations key="med" url="/consultations" />)} />

        {/* Super admin */}
        <Route path="admin/stats" element={pour(['admin'], <Dashboard />)} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;