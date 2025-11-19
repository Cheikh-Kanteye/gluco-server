class SocketHandlers {
  constructor(alertService, patientService) {
    this.alertService = alertService;
    this.patientService = patientService;
  }

  handleConnection(io) {
    io.on("connection", (socket) => {
      console.log(`✅ Nouvelle connexion: ${socket.id}`);

      // Envoyer le nombre d'alertes non vues au nouveau client
      const alertesNonVues = this.alertService.getAlerts(true);
      socket.emit("alertes-initiales", alertesNonVues);

      socket.on("disconnect", () => {
        console.log(`❌ Déconnexion: ${socket.id}`);
      });

      // Événement personnalisé pour que le médecin s'identifie
      socket.on("medecin-connecte", (data) => {
        console.log(`👨‍⚕️ Médecin connecté: ${data.nom || "Anonyme"}`);
        socket.emit("bienvenue", {
          message: "Connexion au serveur Gluco-Plus réussie",
          alertesEnAttente: this.alertService.getActiveAlertsCount(),
        });
      });

      // Événement pour marquer une alerte comme vue
      socket.on("alerte-vue", (alertId) => {
        const alert = this.alertService.markAlertAsViewed(alertId);
        if (alert) {
          // Notifier tous les clients connectés
          io.emit("alerte-vue", alert);
        }
      });

      // Événement pour acquitter une alerte
      socket.on("alerte-acquittee", (alertId) => {
        const alert = this.alertService.acknowledgeAlert(alertId);
        if (alert) {
          // Notifier tous les clients connectés
          io.emit("alerte-acquittee", alert);
        }
      });
    });
  }
}

module.exports = SocketHandlers;
