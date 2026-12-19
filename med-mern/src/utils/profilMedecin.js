const Medecin = require('../models/medecinModel');

// Retourne la fiche Medecin liée au compte connecté (rôle "medecin"), sinon null
const getProfilMedecin = (user) => Medecin.findOne({ user: user._id });

module.exports = getProfilMedecin;