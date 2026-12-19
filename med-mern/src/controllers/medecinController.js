const bcrypt = require('bcryptjs');
const Medecin = require('../models/medecinModel');
const User = require('../models/userModel');
const RendezVous = require('../models/rendezVousModel');
const handleError = require('../utils/handleError');
const getProfilMedecin = require('../utils/profilMedecin');
const { estNonVide, estEmailValide } = require('../utils/validators');

// GET /api/medecins (Tout utilisateur connecté ; la liste des patients reste confidentielle)
const getAllMedecins = async (req, res) => {
  try {
    const { specialite } = req.query; // filtre optionnel ?specialite=Cardiologie (comme ?author= en Séance 2)

    const filtre = {};
    if (specialite) {
      filtre.specialite = specialite;
    }

    const medecins = await Medecin.find(filtre).select('-patients');
    res.status(200).json({ total: medecins.length, medecins });
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/medecins/:id
const getMedecinById = async (req, res) => {
  try {
    const medecin = await Medecin.findById(req.params.id).select('-patients');

    if (!medecin) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    res.status(200).json(medecin);
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/medecins/:id/patients (Admin : relation N:N résolue avec .populate())
const getMedecinPatients = async (req, res) => {
  try {
    const medecin = await Medecin.findById(req.params.id).populate('patients', 'name email');

    if (!medecin) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    res.status(200).json(medecin);
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/medecins/me/patients (Médecin : SES patients, relation N:N avec .populate())
const getMesPatients = async (req, res) => {
  try {
    const profil = await getProfilMedecin(req.user);

    if (!profil) {
      return res.status(404).json({ message: 'Aucune fiche médecin liée à ce compte' });
    }

    await profil.populate('patients', 'name email');
    res.status(200).json({ total: profil.patients.length, patients: profil.patients });
  } catch (err) {
    handleError(err, res);
  }
};

// POST /api/medecins (Admin : crée la fiche médecin ET son compte de connexion)
const createMedecin = async (req, res) => {
  try {
    const { nom, specialite, telephone, email, password } = req.body;

    if (!estNonVide(nom) || !estNonVide(specialite) || !estNonVide(email) || !estNonVide(password)) {
      return res.status(400).json({ message: 'Nom, spécialité, email et mot de passe sont obligatoires' });
    }
    if (!estEmailValide(email)) {
      return res.status(400).json({ message: "Format d'email invalide" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Le mot de passe doit comporter au moins 6 caractères' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé' });
    }

    // 1) Compte de connexion avec le rôle "medecin" (mot de passe haché)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const compte = await User.create({ name: nom, email, password: hashedPassword, role: 'medecin' });

    // 2) Fiche médecin liée au compte ; si elle échoue, on annule le compte créé
    try {
      const medecin = await Medecin.create({ nom, specialite, telephone, user: compte._id });
      res.status(201).json(medecin);
    } catch (err) {
      await User.findByIdAndDelete(compte._id);
      throw err;
    }
  } catch (err) {
    handleError(err, res);
  }
};

// PUT /api/medecins/:id (Admin)
const updateMedecin = async (req, res) => {
  try {
    const medecin = await Medecin.findById(req.params.id);

    if (!medecin) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    const { nom, specialite, telephone } = req.body;

    medecin.nom = nom || medecin.nom;
    medecin.specialite = specialite || medecin.specialite;
    medecin.telephone = telephone || medecin.telephone;

    const updated = await medecin.save();
    res.status(200).json(updated);
  } catch (err) {
    handleError(err, res);
  }
};

// DELETE /api/medecins/:id (Admin : supprime aussi le compte du médecin)
const deleteMedecin = async (req, res) => {
  try {
    const medecin = await Medecin.findById(req.params.id);

    if (!medecin) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    // Garde d'intégrité référentielle (Séance 3, exercice 1)
    const rdvLie = await RendezVous.findOne({ medecin: req.params.id });
    if (rdvLie) {
      return res.status(400).json({ message: 'Impossible de supprimer un médecin ayant des rendez-vous' });
    }

    if (medecin.user) {
      await User.findByIdAndDelete(medecin.user);
    }
    await Medecin.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Médecin supprimé avec succès', id: req.params.id });
  } catch (err) {
    handleError(err, res);
  }
};

module.exports = {
  getAllMedecins,
  getMedecinById,
  getMedecinPatients,
  getMesPatients,
  createMedecin,
  updateMedecin,
  deleteMedecin
};