const Measurement = require("../models/Measurement");
const GlucoseService = require("./GlucoseService");

class MeasurementService {
  constructor() {
    this.measurements = [];
  }

  // Créer une nouvelle mesure
  createMeasurement(patientId, valeurGlucose, patient) {
    const id = `mesure_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    const measurement = new Measurement(id, patientId, valeurGlucose, patient);
    this.measurements.push(measurement);
    return measurement;
  }

  // Récupérer toutes les mesures
  getAllMeasurements() {
    return [...this.measurements];
  }

  // Récupérer les mesures par patient
  getMeasurementsByPatientId(patientId) {
    return this.measurements.filter((m) => m.patientId === patientId);
  }

  // Récupérer les mesures avec filtres
  getMeasurements(patientId = null, limit = null) {
    let filtered = [...this.measurements];

    if (patientId) {
      filtered = filtered.filter((m) => m.patientId === patientId);
    }

    // Trier par date décroissante
    filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (limit) {
      filtered = filtered.slice(0, parseInt(limit));
    }

    return filtered.map((m) => m.toJSON());
  }

  // Compter le nombre total de mesures
  getTotalMeasurements() {
    return this.measurements.length;
  }

  // Vérifier si une mesure nécessite une alerte
  requiresAlert(measurement) {
    return GlucoseService.requiresAlert(measurement.risque);
  }
}

module.exports = MeasurementService;
