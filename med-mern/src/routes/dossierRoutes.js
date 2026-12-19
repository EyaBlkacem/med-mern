const express = require('express');
const router = express.Router();

const {
  createDossier,
  getMyDossier,
  updateMyDossier,
  getDossierByPatient
} = require('../controllers/dossierController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

// Le patient gère SON dossier
router.post('/', protect, createDossier);
router.get('/me', protect, getMyDossier);
router.put('/me', protect, updateMyDossier);

// L'admin consulte le dossier d'un patient
router.get('/patient/:patientId', protect, adminOnly, getDossierByPatient);

module.exports = router;