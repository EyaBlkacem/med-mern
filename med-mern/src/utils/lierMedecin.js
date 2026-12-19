const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/userModel');
const Medecin = require('../models/medecinModel');

dotenv.config();

const API_URL = process.env.API_URL || 'http://localhost:3000/api';

// Nom EXACT de la fiche médecin déjà créée dans l'application
const NOM_FICHE = 'Eya';
const compte = {
  name: 'Dr Eya',
  email: 'dr.eya@medicare.com',
  password: 'Medecin2026'
};

(async () => {
  try {
    // 1. Créer le compte via l'API
    const res = await fetch(`${API_URL}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(compte)
    });
    console.log('Inscription :', res.status === 201 ? 'créé' : 'déjà existant ou erreur (' + res.status + ')');

    // 2. Rôle "medecin" + lien avec la fiche médecin existante
    await connectDB(process.env.MONGODB_URI);
    await User.updateOne({ email: compte.email }, { role: 'medecin' });
    const user = await User.findOne({ email: compte.email });
    const r = await Medecin.updateOne({ nom: NOM_FICHE }, { user: user._id });
    console.log(r.matchedCount ? `Fiche "${NOM_FICHE}" liée au compte ${compte.email}` : `Aucune fiche nommée "${NOM_FICHE}"`);
  } catch (err) {
    console.error('Erreur :', err.message);
  } finally {
    await mongoose.disconnect();
  }
})();