const express = require("express");
const router = express.Router();

// Import controller
const MeasurementController = require("../controllers/MeasurementController");

// Create controller instance with dependencies
// Note: Dependencies will be injected when creating the router
let measurementController;

function createMeasurementRoutes(
  measurementService,
  alertService,
  patientService
) {
  measurementController = new MeasurementController(
    measurementService,
    alertService,
    patientService
  );

  // POST /api/mesures
  router.post("/", (req, res) =>
    measurementController.createMeasurement(req, res)
  );

  // GET /api/mesures
  router.get("/", (req, res) =>
    measurementController.getMeasurements(req, res)
  );

  return router;
}

module.exports = createMeasurementRoutes;
