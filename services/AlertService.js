const Alert = require("../models/Alert");

class AlertService {
  constructor() {
    this.alerts = [];
  }

  // Créer une nouvelle alerte
  createAlert(measurementId, patientId, patient, valeurGlucose, risque) {
    const alert = new Alert(
      measurementId,
      patientId,
      patient,
      valeurGlucose,
      risque
    );
    this.alerts.push(alert);
    return alert;
  }

  // Récupérer toutes les alertes
  getAllAlerts() {
    return [...this.alerts];
  }

  // Récupérer les alertes par patient
  getAlertsByPatientId(patientId) {
    return this.alerts.filter((a) => a.patientId === patientId);
  }

  // Récupérer les alertes avec filtres
  getAlerts(nonVues = null, patientId = null) {
    let filtered = [...this.alerts];

    if (nonVues === "true") {
      filtered = filtered.filter((a) => !a.vue);
    }

    if (patientId) {
      filtered = filtered.filter((a) => a.patientId === patientId);
    }

    // Trier par date décroissante
    filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return filtered.map((a) => a.toJSON());
  }

  // Marquer une alerte comme vue
  markAlertAsViewed(id) {
    const alert = this.alerts.find((a) => a.id === id);
    if (alert) {
      alert.markAsViewed();
      return alert;
    }
    return null;
  }

  // Acquitter une alerte
  acknowledgeAlert(id) {
    const alert = this.alerts.find((a) => a.id === id);
    if (alert) {
      alert.acknowledge();
      return alert;
    }
    return null;
  }

  // Compter les alertes actives
  getActiveAlertsCount() {
    return this.alerts.filter((a) => a.isActive()).length;
  }

  // Récupérer une alerte par ID
  getAlertById(id) {
    return this.alerts.find((a) => a.id === id) || null;
  }
}

module.exports = AlertService;
