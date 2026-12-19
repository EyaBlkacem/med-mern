// Module utilitaire réutilisable (Séance 2, exercice 2)

const estNonVide = (chaine) => typeof chaine === 'string' && chaine.trim().length > 0;

const estEmailValide = (email) => {
  return typeof email === 'string' && email.includes('@') && email.includes('.');
};

// Vérifie qu'une valeur peut devenir une vraie date (ex : "2026-11-20")
const estDateValide = (valeur) => {
  return valeur !== undefined && !isNaN(new Date(valeur).getTime());
};

module.exports = { estNonVide, estEmailValide, estDateValide };