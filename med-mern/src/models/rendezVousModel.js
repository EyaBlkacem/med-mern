const mongoose = require('mongoose');

//   un patient (User) a plusieurs rendez-vous
//   un médecin (Medecin) a plusieurs rendez-vous
const rendezVousSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le patient est obligatoire']
    },
    medecin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medecin',
      required: [true, 'Le médecin est obligatoire']
    },
    date: {
      type: Date,
      required: [true, 'La date est obligatoire']
    },
    heure: {
      type: String,
      required: [true, "L'heure est obligatoire"],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, "Format d'heure invalide (ex : 09:30)"]
    },
    motif: {
      type: String,
      required: [true, 'Le motif est obligatoire'],
      trim: true,
      maxlength: [200, 'Le motif ne peut pas dépasser 200 caractères']
    },
    statut: {
      type: String,
      enum: {
        values: ['en_attente', 'confirme', 'annule', 'termine'],
        message: "{VALUE} n'est pas un statut valide"
      },
      default: 'en_attente'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('RendezVous', rendezVousSchema);