const GlucoseService = require("../services/GlucoseService");

class Measurement {
  constructor(id, patientId, valeurGlucose, patient) {
    this.id = id;
    this.patientId = patientId;
    this.valeurGlucose = valeurGlucose;
    this.patient = patient;
    this.timestamp = new Date().toISOString();
    this.risque = GlucoseService.evaluerRisque(valeurGlucose);
  }

  // Méthode pour sérialiser pour l'API
  toJSON() {
    return {
      id: this.id,
      patientId: this.patientId,
      valeurGlucose: this.valeurGlucose,
      timestamp: this.timestamp,
      patient: this.patient,
      risque: this.risque,
    };
  }
}

module.exports = Measurement;
