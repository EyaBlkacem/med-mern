const Consultation = require('../models/consultationModel');
const RendezVous = require('../models/rendezVousModel');
const Medecin = require('../models/medecinModel');
const handleError = require('../utils/handleError');
const getProfilMedecin = require('../utils/profilMedecin');
const { estNonVide } = require('../utils/validators');

// POST /api/consultations (Médecin : saisit le compte-rendu d'un de SES rendez-vous)
const createConsultation = async (req, res) => {
  try {
    const { rendezVousId, diagnostic, traitement, notes } = req.body;

    if (!rendezVousId || !estNonVide(diagnostic)) {
      return res.status(400).json({ message: 'rendezVousId et diagnostic sont obligatoires' });
    }

    const rdv = await RendezVous.findById(rendezVousId);
    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }
    if (rdv.statut === 'annule') {
      return res.status(400).json({ message: 'Impossible de créer une consultation pour un rendez-vous annulé' });
    }

    // Le rendez-vous doit concerner CE médecin
    const profil = await getProfilMedecin(req.user);
    if (!profil || rdv.medecin.toString() !== profil._id.toString()) {
      return res.status(403).json({ message: "Action interdite : ce rendez-vous ne concerne pas vos patients" });
    }

    // Une seule consultation par rendez-vous
    const existe = await Consultation.findOne({ rendezVous: rendezVousId });
    if (existe) {
      return res.status(409).json({ message: 'Une consultation existe déjà pour ce rendez-vous' });
    }

    // Le patient et le médecin sont repris du rendez-vous (jamais du body)
    const consultation = await Consultation.create({
      rendezVous: rdv._id,
      patient: rdv.patient,
      medecin: rdv.medecin,
      diagnostic,
      traitement,
      notes
    });

    // 1) Le rendez-vous passe au statut "termine"
    rdv.statut = 'termine';
    await rdv.save();

    // 2) Relation N:N : le patient rejoint la liste des patients suivis du médecin (sans doublon)
    const medecin = await Medecin.findById(rdv.medecin);
    const dejaSuivi = medecin.patients.some((p) => p.toString() === rdv.patient.toString());
    if (!dejaSuivi) {
      medecin.patients.push(rdv.patient);
      await medecin.save();
    }

    await consultation.populate('patient', 'name email');
    await consultation.populate('medecin', 'nom specialite');
    res.status(201).json(consultation);
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/consultations/my-consultations (Le patient consulte SES comptes-rendus)
const getMyConsultations = async (req, res) => {
  try {
    const consultations = await Consultation.find({ patient: req.user._id })
      .populate('medecin', 'nom specialite')
      .populate('rendezVous', 'date heure motif');
    res.status(200).json({ total: consultations.length, consultations });
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/consultations (Personnel : l'admin voit tout, un médecin voit SEULEMENT ses consultations)
const getAllConsultations = async (req, res) => {
  try {
    const filtre = {};

    if (req.user.role === 'medecin') {
      const profil = await getProfilMedecin(req.user);
      if (!profil) {
        return res.status(404).json({ message: 'Aucune fiche médecin liée à ce compte' });
      }
      filtre.medecin = profil._id;
    }

    const consultations = await Consultation.find(filtre)
      .populate('patient', 'name email')
      .populate('medecin', 'nom specialite')
      .populate('rendezVous', 'date heure motif');
    res.status(200).json({ total: consultations.length, consultations });
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/consultations/:id (Le patient concerné, son médecin ou un admin)
const getConsultationById = async (req, res) => {
  try {
    const consultation = await Consultation.findById(req.params.id)
      .populate('patient', 'name email')
      .populate('medecin', 'nom specialite')
      .populate('rendezVous', 'date heure motif');

    if (!consultation) {
      return res.status(404).json({ message: 'Consultation non trouvée' });
    }

    const estPatient = consultation.patient._id.toString() === req.user._id.toString();
    let estSonMedecin = false;
    if (req.user.role === 'medecin') {
      const profil = await getProfilMedecin(req.user);
      estSonMedecin = !!profil && consultation.medecin._id.toString() === profil._id.toString();
    }

    if (!estPatient && !estSonMedecin && req.user.role !== 'admin') {
      return res.status(403).json({ message: "Action interdite : cette consultation ne vous concerne pas" });
    }

    res.status(200).json(consultation);
  } catch (err) {
    handleError(err, res);
  }
};

// PUT /api/consultations/:id (Médecin : corriger SON compte-rendu)
const updateConsultation = async (req, res) => {
  try {
    const consultation = await Consultation.findById(req.params.id);

    if (!consultation) {
      return res.status(404).json({ message: 'Consultation non trouvée' });
    }

    const profil = await getProfilMedecin(req.user);
    if (!profil || consultation.medecin.toString() !== profil._id.toString()) {
      return res.status(403).json({ message: "Action interdite : cette consultation n'est pas la vôtre" });
    }

    const { diagnostic, traitement, notes } = req.body;

    consultation.diagnostic = diagnostic || consultation.diagnostic;
    consultation.traitement = traitement || consultation.traitement;
    consultation.notes = notes || consultation.notes;

    const updated = await consultation.save();
    res.status(200).json(updated);
  } catch (err) {
    handleError(err, res);
  }
};

module.exports = {
  createConsultation,
  getMyConsultations,
  getAllConsultations,
  getConsultationById,
  updateConsultation
};