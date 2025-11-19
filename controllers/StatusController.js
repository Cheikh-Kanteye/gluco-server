class StatusController {
  constructor(alertService, patientService, measurementService) {
    this.alertService = alertService;
    this.patientService = patientService;
    this.measurementService = measurementService;
  }

  // GET /api/status
  getStatus = (req, res) => {
    const status = {
      status: "OK",
      message: "Serveur Gluco-Plus actif",
      timestamp: new Date().toISOString(),
      connectedClients: req.io ? req.io.engine.clientsCount : 0,
      patientsActifs: this.patientService.getActivePatientsCount(),
      totalMesures: this.measurementService.getTotalMeasurements(),
      alertesActives: this.alertService.getActiveAlertsCount(),
    };

    res.json(status);
  };
}

module.exports = StatusController;
