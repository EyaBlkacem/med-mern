const RendezVous = require('../models/rendezVousModel');
const Medecin = require('../models/medecinModel');
const Consultation = require('../models/consultationModel');
const handleError = require('../utils/handleError');
const getProfilMedecin = require('../utils/profilMedecin');
const { estNonVide, estDateValide } = require('../utils/validators');

// Un créneau est "pris" si le médecin a déjà un rendez-vous non annulé à la même
// date et à la même heure. excludeId sert lors d'une modification (on ne se
// compare pas à soi-même). On utilise .find() puis .some() (Séance 2).
const creneauPris = async (medecinId, jour, heure, excludeId) => {
  const memeCreneau = await RendezVous.find({ medecin: medecinId, date: jour, heure });
  return memeCreneau.some(
    (r) => r.statut !== 'annule' && (!excludeId || r._id.toString() !== excludeId.toString())
  );
};

// Ramène une date à minuit UTC (on ne compare que le jour)
const normaliserJour = (valeur) => {
  const jour = new Date(valeur);
  jour.setUTCHours(0, 0, 0, 0);
  return jour;
};

// Vrai si l'utilisateur est le patient du RDV ou un admin (Séance 4)
const peutAcceder = (rdv, user) => {
  return rdv.patient.toString() === user._id.toString() || user.role === 'admin';
};

// POST /api/rendezvous (Le patient prend rendez-vous : le patient vient du token)
const createRendezVous = async (req, res) => {
  try {
    const { medecinId, date, heure, motif } = req.body;

    if (!medecinId || !estDateValide(date) || !estNonVide(heure) || !estNonVide(motif)) {
      return res.status(400).json({ message: 'medecinId, date, heure et motif sont obligatoires' });
    }

    const jour = normaliserJour(date);
    if (jour < normaliserJour(new Date())) {
      return res.status(400).json({ message: "La date du rendez-vous doit être aujourd'hui ou dans le futur" });
    }

    // Le médecin doit exister
    const medecin = await Medecin.findById(medecinId);
    if (!medecin) {
      return res.status(404).json({ message: 'Médecin non trouvé' });
    }

    // Le créneau doit être libre
    if (await creneauPris(medecinId, jour, heure)) {
      return res.status(409).json({ message: 'Ce créneau est déjà réservé pour ce médecin' });
    }

    const rdv = await RendezVous.create({
      patient: req.user._id, // extrait du token vérifié : usurpation impossible
      medecin: medecinId,
      date: jour,
      heure,
      motif
    });

    // populate sur un document déjà créé (comme en Séance 3), un champ après l'autre
    await rdv.populate('patient', 'name email');
    await rdv.populate('medecin', 'nom specialite');
    res.status(201).json(rdv);
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/rendezvous/my-rendezvous (Mes rendez-vous : placé AVANT /:id dans les routes)
const getMyRendezVous = async (req, res) => {
  try {
    const rdvs = await RendezVous.find({ patient: req.user._id })
      .populate('medecin', 'nom specialite')
      .sort({ date: 1, heure: 1 });
    res.status(200).json({ total: rdvs.length, rendezVous: rdvs });
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/rendezvous (Personnel : l'admin voit tout, un médecin voit SEULEMENT ses rendez-vous)
const getAllRendezVous = async (req, res) => {
  try {
    const { statut, medecin } = req.query;

    const filtre = {};
    if (statut) {
      filtre.statut = statut;
    }

    if (req.user.role === 'medecin') {
      // Un médecin ne voit que les rendez-vous de SES patients
      const profil = await getProfilMedecin(req.user);
      if (!profil) {
        return res.status(404).json({ message: 'Aucune fiche médecin liée à ce compte' });
      }
      filtre.medecin = profil._id;
    } else if (medecin) {
      filtre.medecin = medecin;
    }

    const rdvs = await RendezVous.find(filtre)
      .populate('patient', 'name email')
      .populate('medecin', 'nom specialite')
      .sort({ date: 1, heure: 1 });
    res.status(200).json({ total: rdvs.length, rendezVous: rdvs });
  } catch (err) {
    handleError(err, res);
  }
};

// GET /api/rendezvous/:id (Propriétaire ou admin)
const getRendezVousById = async (req, res) => {
  try {
    const rdv = await RendezVous.findById(req.params.id)
      .populate('patient', 'name email')
      .populate('medecin', 'nom specialite');

    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    // Après populate, rdv.patient est un objet : on compare avec son _id
    if (rdv.patient._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Action interdite : ce rendez-vous ne vous appartient pas' });
    }

    res.status(200).json(rdv);
  } catch (err) {
    handleError(err, res);
  }
};

// PUT /api/rendezvous/:id (Propriétaire ou admin : modifier date / heure / motif)
const updateRendezVous = async (req, res) => {
  try {
    const rdv = await RendezVous.findById(req.params.id);

    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }
    if (!peutAcceder(rdv, req.user)) {
      return res.status(403).json({ message: 'Action interdite : ce rendez-vous ne vous appartient pas' });
    }

    const { date, heure, motif } = req.body;

    if (date && !estDateValide(date)) {
      return res.status(400).json({ message: 'Date invalide' });
    }

    const nouveauJour = date ? normaliserJour(date) : rdv.date;
    const nouvelleHeure = heure || rdv.heure;

    if (nouveauJour < normaliserJour(new Date())) {
      return res.status(400).json({ message: "La date du rendez-vous doit être aujourd'hui ou dans le futur" });
    }
    if (await creneauPris(rdv.medecin, nouveauJour, nouvelleHeure, rdv._id)) {
      return res.status(409).json({ message: 'Ce créneau est déjà réservé pour ce médecin' });
    }

    rdv.date = nouveauJour;
    rdv.heure = nouvelleHeure;
    rdv.motif = motif || rdv.motif;

    const updated = await rdv.save();
    res.status(200).json(updated);
  } catch (err) {
    handleError(err, res);
  }
};

// PUT /api/rendezvous/:id/annuler (Propriétaire ou admin)
const annulerRendezVous = async (req, res) => {
  try {
    const rdv = await RendezVous.findById(req.params.id);

    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }
    if (!peutAcceder(rdv, req.user)) {
      return res.status(403).json({ message: 'Action interdite : ce rendez-vous ne vous appartient pas' });
    }
    if (rdv.statut === 'termine') {
      return res.status(400).json({ message: 'Un rendez-vous terminé ne peut pas être annulé' });
    }

    rdv.statut = 'annule';
    await rdv.save();
    res.status(200).json({ message: 'Rendez-vous annulé', rendezVous: rdv });
  } catch (err) {
    handleError(err, res);
  }
};

// PUT /api/rendezvous/:id/statut (Médecin : confirmer, terminer, annuler SES rendez-vous)
const updateStatut = async (req, res) => {
  try {
    const { statut } = req.body;

    if (!['en_attente', 'confirme', 'annule', 'termine'].includes(statut)) {
      return res.status(400).json({ message: 'Statut invalide (en_attente, confirme, annule ou termine)' });
    }

    const rdv = await RendezVous.findById(req.params.id);

    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    // Le rendez-vous doit appartenir à CE médecin
    const profil = await getProfilMedecin(req.user);
    if (!profil || rdv.medecin.toString() !== profil._id.toString()) {
      return res.status(403).json({ message: 'Action interdite : ce rendez-vous ne concerne pas vos patients' });
    }

    rdv.statut = statut;
    await rdv.save();

    res.status(200).json(rdv);
  } catch (err) {
    handleError(err, res);
  }
};

// DELETE /api/rendezvous/:id (Admin)
const deleteRendezVous = async (req, res) => {
  try {
    const rdv = await RendezVous.findById(req.params.id);

    if (!rdv) {
      return res.status(404).json({ message: 'Rendez-vous non trouvé' });
    }

    // Garde d'intégrité : on ne supprime pas un rendez-vous ayant une consultation
    const consultation = await Consultation.findOne({ rendezVous: req.params.id });
    if (consultation) {
      return res.status(400).json({ message: 'Impossible de supprimer un rendez-vous ayant une consultation' });
    }

    await RendezVous.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Rendez-vous supprimé avec succès', id: req.params.id });
  } catch (err) {
    handleError(err, res);
  }
};

module.exports = {
  createRendezVous,
  getMyRendezVous,
  getAllRendezVous,
  getRendezVousById,
  updateRendezVous,
  annulerRendezVous,
  updateStatut,
  deleteRendezVous
};