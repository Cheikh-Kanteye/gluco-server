class MeasurementController {
  constructor(measurementService, alertService, patientService) {
    this.measurementService = measurementService;
    this.alertService = alertService;
    this.patientService = patientService;
  }

  // POST /api/mesures
  createMeasurement = (req, res) => {
    try {
      const { patientId, valeurGlucose, nom, prenom } = req.body;

      // Validation
      if (!patientId || !valeurGlucose) {
        return res.status(400).json({
          error: "patientId et valeurGlucose sont requis",
        });
      }

      // Créer ou mettre à jour le patient
      const patient = this.patientService.getOrCreatePatient(
        patientId,
        nom,
        prenom
      );

      // Créer la mesure
      const measurement = this.measurementService.createMeasurement(
        patientId,
        valeurGlucose,
        patient
      );

      // Vérifier si une alerte doit être créée
      if (this.measurementService.requiresAlert(measurement.risque)) {
        const alert = this.alertService.createAlert(
          measurement.id,
          patientId,
          patient,
          valeurGlucose,
          measurement.risque
        );

        // Notifier via WebSocket
        if (req.io) {
          req.io.emit("nouvelle-alerte", alert.toJSON());
          console.log(
            `🚨 ALERTE ${measurement.risque.urgence.toUpperCase()} - Patient: ${patient.getFullName()}, Glucose: ${valeurGlucose} mg/dL (${
              measurement.risque.type
            })`
          );
        }
      }

      // Notifier de la nouvelle mesure
      if (req.io) {
        req.io.emit("nouvelle-mesure", measurement.toJSON());
      }

      res.status(201).json({
        success: true,
        mesure: measurement.toJSON(),
        risque: measurement.risque,
        alerteCreee: this.measurementService.requiresAlert(measurement.risque),
      });
    } catch (error) {
      console.error("Erreur lors de la création de la mesure:", error);
      res.status(500).json({ error: "Erreur interne du serveur" });
    }
  };

  // GET /api/mesures
  getMeasurements = (req, res) => {
    try {
      const { patientId, limit } = req.query;
      const measurements = this.measurementService.getMeasurements(
        patientId,
        limit
      );
      res.json(measurements);
    } catch (error) {
      console.error("Erreur lors de la récupération des mesures:", error);
      res.status(500).json({ error: "Erreur interne du serveur" });
    }
  };
}

module.exports = MeasurementController;
