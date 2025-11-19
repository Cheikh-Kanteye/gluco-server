class AlertController {
  constructor(alertService) {
    this.alertService = alertService;
  }

  // GET /api/alertes
  getAlerts = (req, res) => {
    try {
      const { nonVues, patientId } = req.query;
      const alerts = this.alertService.getAlerts(nonVues, patientId);
      res.json(alerts);
    } catch (error) {
      console.error("Erreur lors de la récupération des alertes:", error);
      res.status(500).json({ error: "Erreur interne du serveur" });
    }
  };

  // PUT /api/alertes/:id/vue
  markAlertAsViewed = (req, res) => {
    try {
      const { id } = req.params;
      const alert = this.alertService.markAlertAsViewed(id);

      if (!alert) {
        return res.status(404).json({ error: "Alerte non trouvée" });
      }

      // Notifier via WebSocket
      if (req.io) {
        req.io.emit("alerte-vue", alert.toJSON());
      }

      res.json(alert.toJSON());
    } catch (error) {
      console.error("Erreur lors du marquage de l'alerte comme vue:", error);
      res.status(500).json({ error: "Erreur interne du serveur" });
    }
  };
}

module.exports = AlertController;
