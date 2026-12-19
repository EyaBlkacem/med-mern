const mongoose = require('mongoose');

// Connexion asynchrone à MongoDB Atlas (Séance 3)
async function connectDB(uri) {
  if (!uri) {
    throw new Error("L'URI MongoDB est absente des variables d'environnement (.env)");
  }

  await mongoose.connect(uri, {
    autoIndex: true // construit automatiquement les index (ex : unique)
  });

  console.log('Connexion à MongoDB Atlas établie avec succès !');
}

module.exports = connectDB;