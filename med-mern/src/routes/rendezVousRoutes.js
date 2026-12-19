const express = require('express');
const router = express.Router();

const {
  createRendezVous,
  getMyRendezVous,
  getAllRendezVous,
  getRendezVousById,
  updateRendezVous,
  annulerRendezVous,
  updateStatut,
  deleteRendezVous
} = require('../controllers/rendezVousController');
const { protect, adminOnly, medecinOnly, staffOnly } = require('../middlewares/authMiddleware');

router.post('/', protect, createRendezVous);

// IMPORTANT : '/my-rendezvous' AVANT '/:id', sinon Express prendrait "my-rendezvous" pour un id
router.get('/my-rendezvous', protect, getMyRendezVous);

router.get('/', protect, staffOnly, getAllRendezVous);
router.get('/:id', protect, getRendezVousById);
router.put('/:id', protect, updateRendezVous);
router.put('/:id/annuler', protect, annulerRendezVous);
router.put('/:id/statut', protect, medecinOnly, updateStatut);
router.delete('/:id', protect, adminOnly, deleteRendezVous);

module.exports = router;