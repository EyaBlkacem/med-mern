const Dossier = require('../models/dossierModel');
const handleError = require('../utils/handleError');
const { estDateValide } = require('../utils/validators');

// POST /api/dossiers (Le patient crée SON dossier : le patient vient du token)
const createDossier = async (req, res) => {
  try {
    const { dateNaissance, telephone, groupeSanguin, allergies, antecedents } = req.body;

    if (!estDateValide(dateNaissance)) {
      return res.status(400).json({ message: 'Une date de naissance valide est obligatoire' });
    }

    // Relation 1:1 : un seul dossier par patient
    const existe = await Dossier.findOne({ patient: req.user._id });
    if (existe) {
      return res.status(409).json({ message: 'Vous possédez déjà un dossier médical' });
    }

    const dossier = await Dossier.create({
      patient: req.user._id, // jamais req.body.patient : usurpation impossible
      dateNaissance,
      telephone,
      groupeSanguin,
      allergies,
      antecedents
    });

    const populated = await dossier.populate('patient', 'name email');
    res.status(201).json(populated);
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/dossiers/me (Mon dossier)
const getMyDossier = async (req, res) => {
  try {
    const dossier = await Dossier.findOne({ patient: req.user._id }).populate('patient', 'name email');

    if (!dossier) {
      return res.status(404).json({ message: "Vous n'avez pas encore de dossier médical" });
    }

    res.status(200).json(dossier);
  } catch (err) {
    handleError(err, res);
  }
};

// PUT /api/dossiers/me (Modifier mon dossier)
const updateMyDossier = async (req, res) => {
  try {
    const dossier = await Dossier.findOne({ patient: req.user._id });

    if (!dossier) {
      return res.status(404).json({ message: "Vous n'avez pas encore de dossier médical" });
    }

    const { dateNaissance, telephone, groupeSanguin, allergies, antecedents } = req.body;

    dossier.dateNaissance = dateNaissance || dossier.dateNaissance;
    dossier.telephone = telephone || dossier.telephone;
    dossier.groupeSanguin = groupeSanguin || dossier.groupeSanguin;
    dossier.allergies = allergies || dossier.allergies;
    dossier.antecedents = antecedents || dossier.antecedents;

    const updated = await dossier.save(); // save() exécute aussi les validations du schéma
    const populated = await updated.populate('patient', 'name email');
    res.status(200).json(populated);
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/dossiers/patient/:patientId (Admin : consulter le dossier d'un patient)
const getDossierByPatient = async (req, res) => {
  try {
    const dossier = await Dossier.findOne({ patient: req.params.patientId }).populate('patient', 'name email');

    if (!dossier) {
      return res.status(404).json({ message: 'Dossier médical introuvable pour ce patient' });
    }

    res.status(200).json(dossier);
  } catch (err) {
    handleError(err, res);
  }
};

module.exports = { createDossier, getMyDossier, updateMyDossier, getDossierByPatient };