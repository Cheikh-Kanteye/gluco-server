const express = require("express");
const router = express.Router();

// Middleware pour injecter les services dans req
const injectServices = (patientService, measurementService, alertService) => {
  return (req, res, next) => {
    req.patientService = patientService;
    req.measurementService = measurementService;
    req.alertService = alertService;
    next();
  };
};

module.exports = (
  patientController,
  patientService,
  measurementService,
  alertService
) => {
  router.use(injectServices(patientService, measurementService, alertService));

  // GET /api/patients
  router.get("/", patientController.getPatients);

  return router;
};
