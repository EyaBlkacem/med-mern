const express = require('express');
const router = express.Router();

const {
  getAllMedecins,
  getMedecinById,
  getMedecinPatients,
  getMesPatients,
  createMedecin,
  updateMedecin,
  deleteMedecin
} = require('../controllers/medecinController');
const { protect, adminOnly, medecinOnly } = require('../middlewares/authMiddleware');

// Consultation : tout utilisateur connecté
router.get('/', protect, getAllMedecins);

// Plus spécifiques que '/:id' : placées avant par prudence
router.get('/me/patients', protect, medecinOnly, getMesPatients);
router.get('/:id/patients', protect, adminOnly, getMedecinPatients);

router.get('/:id', protect, getMedecinById);

// Écriture : administrateurs uniquement
router.post('/', protect, adminOnly, createMedecin);
router.put('/:id', protect, adminOnly, updateMedecin);
router.delete('/:id', protect, adminOnly, deleteMedecin);

module.exports = router;