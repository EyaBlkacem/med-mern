const User = require('../models/userModel');
const Medecin = require('../models/medecinModel');
const RendezVous = require('../models/rendezVousModel');
const Consultation = require('../models/consultationModel');
const handleError = require('../utils/handleError');

// GET /api/stats (Admin : tableau de bord du cabinet)
// Promise.all lance les 5 comptages EN PARALLÈLE et attend qu'ils soient tous terminés (Séance 3)
const getStats = async (req, res) => {
  try {
    const [nbPatients, nbMedecins, nbRendezVous, nbEnAttente, nbConsultations] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Medecin.countDocuments(),
      RendezVous.countDocuments(),
      RendezVous.countDocuments({ statut: 'en_attente' }),
      Consultation.countDocuments()
    ]);

    res.status(200).json({
      nbPatients,
      nbMedecins,
      nbRendezVous,
      nbEnAttente,
      nbConsultations
    });
  } catch (err) {
    handleError(err, res);
  }
};

module.exports = { getStats };