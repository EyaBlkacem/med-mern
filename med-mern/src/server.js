const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const dossierRoutes = require('./routes/dossierRoutes');
const medecinRoutes = require('./routes/medecinRoutes');
const rendezVousRoutes = require('./routes/rendezVousRoutes');
const consultationRoutes = require('./routes/consultationRoutes');
const statsRoutes = require('./routes/statsRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Charger les variables d'environnement (.env) : toujours en tout premier
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Derrière Render, l'IP réelle du client est dans l'en-tête du proxy (utile au limiteur)
app.set('trust proxy', 1);

// CORS dynamique : localhost en dev + l'URL Vercel en production
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Origine bloquee par CORS_ORIGINS'));
  }
}));

// Middleware pour lire le corps JSON des requêtes (req.body)
app.use(express.json());

// Montage des routeurs modulaires par domaine
app.use('/api/users', userRoutes);
app.use('/api/dossiers', dossierRoutes);
app.use('/api/medecins', medecinRoutes);
app.use('/api/rendezvous', rendezVousRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/ai', aiRoutes);

// Sonde de disponibilité vérifiée par Render
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'connecting',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// Route d'accueil pour tester le statut général du serveur
app.get('/', (req, res) => {
  res.status(200).json({ message: 'API MediCare - Serveur opérationnel' });
});

// Connexion asynchrone à MongoDB Atlas AVANT de démarrer l'écoute
(async () => {
  try {
    // 1. Établir la connexion distante à Atlas
    await connectDB(process.env.MONGODB_URI);

    // 2. Démarrer le serveur HTTP
    app.listen(PORT, () => {
      console.log(`Serveur MediCare en écoute sur http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Erreur critique au démarrage du serveur :', err.message);
    process.exit(1);
  }
})();