// Un seul endroit pour traduire les erreurs Mongoose en codes HTTP
// (ce que la Séance 3 fait dans chaque catch : CastError, ValidationError, 11000)

const handleError = (err, res) => {
  // ID mal formé (ex : GET /api/medecins/abc) -> 400 au lieu de 500
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identifiant invalide (ObjectId attendu)' });
  }

  // Contrainte de schéma violée (required, match, enum, min, max...)
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }

  // Clé unique dupliquée (index unique MongoDB)
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Doublon : cette valeur existe déjà' });
  }

  return res.status(500).json({ message: err.message });
};

module.exports = handleError;