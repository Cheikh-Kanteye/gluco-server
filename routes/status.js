const express = require("express");
const router = express.Router();

// Middleware pour injecter les services dans req
const injectServices = (alertService, patientService, measurementService) => {
  return (req, res, next) => {
    req.alertService = alertService;
    req.patientService = patientService;
    req.measurementService = measurementService;
    next();
  };
};

module.exports = (
  statusController,
  alertService,
  patientService,
  measurementService
) => {
  router.use(injectServices(alertService, patientService, measurementService));

  // GET /api/status
  router.get("/", statusController.getStatus);

  return router;
};
