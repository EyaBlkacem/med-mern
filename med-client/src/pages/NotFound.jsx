import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <>
      <h2>404 – Page introuvable</h2>
      <p>La page demandée n'existe pas.</p>
      <button onClick={() => navigate(-1)}>Retour</button>
    </>
  );
}