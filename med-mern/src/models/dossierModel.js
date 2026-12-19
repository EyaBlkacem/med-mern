const mongoose = require('mongoose');

// Un patient possède un seul dossier : "unique: true" garantit le 1:1.
const dossierSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le patient est obligatoire'],
      unique: true
    },
    dateNaissance: {
      type: Date,
      required: [true, 'La date de naissance est obligatoire']
    },
    telephone: {
      type: String,
      match: [/^\d{8}$/, 'Numéro de téléphone à 8 chiffres requis']
    },
    groupeSanguin: {
      type: String,
      enum: {
        values: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
        message: "{VALUE} n'est pas un groupe sanguin valide"
      }
    },
    allergies: [{ type: String, trim: true }],
    antecedents: {
      type: String,
      maxlength: [500, 'Les antécédents ne peuvent pas dépasser 500 caractères']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('DossierMedical', dossierSchema);