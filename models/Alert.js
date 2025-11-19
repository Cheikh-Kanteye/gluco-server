class Alert {
  constructor(measurementId, patientId, patient, valeurGlucose, risque) {
    this.id = `alerte_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.measurementId = measurementId;
    this.patientId = patientId;
    this.patient = patient;
    this.valeurGlucose = valeurGlucose;
    this.risque = risque;
    this.timestamp = new Date().toISOString();
    this.vue = false;
    this.acquittee = false;
    this.vueLe = null;
    this.acquitteeLe = null;
  }

  // Marquer l'alerte comme vue
  markAsViewed() {
    this.vue = true;
    this.vueLe = new Date().toISOString();
  }

  // Acquitter l'alerte
  acknowledge() {
    this.acquittee = true;
    this.acquitteeLe = new Date().toISOString();
  }

  // Vérifier si l'alerte est active
  isActive() {
    return !this.vue && !this.acquittee;
  }

  // Méthode pour sérialiser pour l'API
  toJSON() {
    return {
      id: this.id,
      measurementId: this.measurementId,
      patientId: this.patientId,
      patient: this.patient,
      valeurGlucose: this.valeurGlucose,
      risque: this.risque,
      timestamp: this.timestamp,
      vue: this.vue,
      acquittee: this.acquittee,
      vueLe: this.vueLe,
      acquitteeLe: this.acquitteeLe,
    };
  }
}

module.exports = Alert;
