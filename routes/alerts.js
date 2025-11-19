const express = require("express");
const router = express.Router();

// Middleware pour injecter les services dans req
const injectServices = (alertService, io) => {
  return (req, res, next) => {
    req.alertService = alertService;
    req.io = io;
    next();
  };
};

module.exports = (alertController, alertService, io) => {
  router.use(injectServices(alertService, io));

  // GET /api/alertes
  router.get("/", alertController.getAlerts);

  // PUT /api/alertes/:id/vue
  router.put("/:id/vue", alertController.markAlertAsViewed);

  return router;
};
