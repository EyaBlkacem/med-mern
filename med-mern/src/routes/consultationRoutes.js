const express = require('express');
const router = express.Router();

const {
  createConsultation,
  getMyConsultations,
  getAllConsultations,
  getConsultationById,
  updateConsultation
} = require('../controllers/consultationController');
const { protect, medecinOnly, staffOnly } = require('../middlewares/authMiddleware');

router.post('/', protect, medecinOnly, createConsultation);

// '/my-consultations' AVANT '/:id'
router.get('/my-consultations', protect, getMyConsultations);

router.get('/', protect, staffOnly, getAllConsultations);
router.get('/:id', protect, getConsultationById);
router.put('/:id', protect, medecinOnly, updateConsultation);

module.exports = router;