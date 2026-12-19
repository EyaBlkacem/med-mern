const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { protect, medecinOnly } = require('../middlewares/authMiddleware');
const { genererNotes, expliquerConsultation } = require('../services/geminiService');

const router = express.Router();

// Protection anti-abus : 10 requêtes par minute et par IP
const limiteur = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  message: { message: 'Trop de requêtes IA, réessayez dans une minute.' }
});
router.use(limiteur);

// POST /api/ai/draft (Admin) : brouillon de notes à partir du diagnostic
router.post('/draft', protect, medecinOnly, async (req, res) => {
  const { diagnostic } = req.body;

  if (!diagnostic || diagnostic.trim().length < 3) {
    return res.status(400).json({ message: 'Diagnostic requis (3 caractères min).' });
  }

  try {
    const notes = await genererNotes(diagnostic.trim());
    res.status(200).json({ notes });
  } catch (err) {
    console.error('Gemini :', err.message);
    res.status(502).json({ message: 'Erreur lors de la génération Gemini.' });
  }
});

// POST /api/ai/explain (Tout utilisateur connecté) : explication en 3 points
router.post('/explain', protect, async (req, res) => {
  const { diagnostic, traitement, notes } = req.body;

  if (!diagnostic || diagnostic.trim().length < 3) {
    return res.status(400).json({ message: 'Diagnostic requis (3 caractères min).' });
  }

  try {
    const liste = Array.isArray(traitement) ? traitement.join(', ') : '';
    const explication = await expliquerConsultation(diagnostic.trim(), liste, notes || '');
    res.status(200).json(explication);
  } catch (err) {
    console.error('Gemini :', err.message);
    res.status(502).json({ message: 'Erreur lors de l\'explication Gemini.' });
  }
});

module.exports = router;