class PatientController {
  constructor(patientService, measurementService, alertService) {
    this.patientService = patientService;
    this.measurementService = measurementService;
    this.alertService = alertService;
  }

  // GET /api/patients
  getPatients = (req, res) => {
    try {
      const patients = this.patientService.getAllPatientsWithStats(
        this.measurementService,
        this.alertService
      );
      res.json(patients);
    } catch (error) {
      console.error("Erreur lors de la récupération des patients:", error);
      res.status(500).json({ error: "Erreur interne du serveur" });
    }
  };
}

module.exports = PatientController;
