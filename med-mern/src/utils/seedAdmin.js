const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/userModel');

dotenv.config();

const API_URL = process.env.API_URL || 'http://localhost:3000/api';
const admin = {
  name: 'Super Admin',
  email: 'admin@medicare.com',
  password: 'Admin2026'
};

(async () => {
  try {
    // 1. Créer le compte via l'API (le mot de passe est haché par le contrôleur)
    const res = await fetch(`${API_URL}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(admin)
    });
    console.log('Inscription :', res.status === 201 ? 'créé' : 'déjà existant ou erreur (' + res.status + ')');

    // 2. Passer le rôle à admin (super administrateur)
    await connectDB(process.env.MONGODB_URI);
    await User.updateOne({ email: admin.email }, { role: 'admin' });
    console.log('Rôle admin appliqué à', admin.email);
  } catch (err) {
    console.error('Erreur :', err.message);
  } finally {
    await mongoose.disconnect();
  }
})();