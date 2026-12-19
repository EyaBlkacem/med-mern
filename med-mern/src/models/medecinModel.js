const mongoose = require('mongoose');

// Relation MANY-TO-MANY (N:N) avec User :
//   un médecin suit plusieurs patients, un patient peut être suivi par plusieurs médecins.
//   On stocke un TABLEAU d'ObjectId avec ref (Séance 3, section 3).
const medecinSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du médecin est obligatoire'],
      trim: true
    },
    specialite: {
      type: String,
      required: [true, 'La spécialité est obligatoire'],
      trim: true
    },
    telephone: {
      type: String,
      match: [/^\d{8}$/, 'Numéro de téléphone à 8 chiffres requis']
    },
       // Compte de connexion du médecin (relation 1:1 avec User, rôle "medecin")
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true },
    patients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] // N:N
  },
  { timestamps: true }
);

module.exports = mongoose.model('Medecin', medecinSchema);