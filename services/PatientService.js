const Patient = require("../models/Patient");

class PatientService {
  constructor() {
    this.patients = new Map(); // Stockage en mémoire des patients
  }

  // Créer ou récupérer un patient existant
  getOrCreatePatient(patientId, nom = null, prenom = null, email = null) {
    if (this.patients.has(patientId)) {
      const patient = this.patients.get(patientId);
      patient.updateLastConnection();
      return patient;
    }

    const patient = new Patient(patientId, nom, prenom, email);
    this.patients.set(patientId, patient);
    return patient;
  }

  // Récupérer un patient par ID
  getPatientById(patientId) {
    return this.patients.get(patientId) || null;
  }

  // Récupérer tous les patients
  getAllPatients() {
    return Array.from(this.patients.values());
  }

  // Récupérer tous les patients avec statistiques
  getAllPatientsWithStats(measurementService, alertService) {
    return this.getAllPatients().map((patient) => {
      const measurements = measurementService.getMeasurementsByPatientId(
        patient.id
      );
      const alerts = alertService.getAlertsByPatient(patient.id);
      const stats = measurementService.getPatientStats(patient.id);

      return {
        ...patient.toJSON(),
        nombreMesures: measurements.length,
        nombreAlertes: alerts.length,
        alertesNonVues: alerts.filter((a) => !a.vue).length,
        derniereMesure:
          measurements.length > 0
            ? measurements[measurements.length - 1]
            : null,
        stats: stats,
      };
    });
  }

  // Compter le nombre de patients actifs
  getActivePatientsCount() {
    return this.patients.size;
  }

  // Mettre à jour les informations d'un patient
  updatePatient(patientId, updates) {
    const patient = this.patients.get(patientId);
    if (patient) {
      Object.assign(patient, updates);
      return patient.toJSON();
    }
    return null;
  }

  // Supprimer un patient
  deletePatient(patientId) {
    return this.patients.delete(patientId);
  }
}

module.exports = PatientService;
