const mongoose = require('mongoose');

// Une consultation est liée à UN rendez-vous (1:1 grâce à unique: true).
// On garde aussi patient et medecin : le patient retrouve ses consultations avec
// Consultation.find({ patient: req.user._id }), comme getMyArticles en Séance 4.
const consultationSchema = new mongoose.Schema(
  {
    rendezVous: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RendezVous',
      required: [true, 'Le rendez-vous est obligatoire'],
      unique: true
    },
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
    diagnostic: {
      type: String,
      required: [true, 'Le diagnostic est obligatoire'],
      trim: true
    },
    traitement: [{ type: String, trim: true }], // liste de médicaments (ordonnance)
    notes: {
      type: String,
      maxlength: [1000, 'Les notes ne peuvent pas dépasser 1000 caractères']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Consultation', consultationSchema);