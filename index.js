const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");

// Import des modules refactorisés
const PatientService = require("./services/PatientService");
const MeasurementService = require("./services/MeasurementService");
const AlertService = require("./services/AlertService");
const GlucoseService = require("./services/GlucoseService");

const StatusController = require("./controllers/StatusController");
const MeasurementController = require("./controllers/MeasurementController");
const AlertController = require("./controllers/AlertController");
const PatientController = require("./controllers/PatientController");

const createStatusRoutes = require("./routes/status");
const createMeasurementRoutes = require("./routes/measurements");
const createAlertRoutes = require("./routes/alerts");
const createPatientRoutes = require("./routes/patients");

const SocketHandlers = require("./sockets/socketHandlers");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Injection des dépendances (services)
const patientService = new PatientService();
const measurementService = new MeasurementService(GlucoseService);
const alertService = new AlertService();

// Controllers avec injection des dépendances
const statusController = new StatusController(
  alertService,
  patientService,
  measurementService
);
const measurementController = new MeasurementController(
  measurementService,
  alertService,
  patientService
);
const alertController = new AlertController(alertService);
const patientController = new PatientController(
  patientService,
  measurementService,
  alertService
);

// Routes avec injection des dépendances
app.use("/api/status", createStatusRoutes(statusController));
app.use(
  "/api/mesures",
  createMeasurementRoutes(measurementService, alertService, patientService)
);
app.use("/api/alertes", createAlertRoutes(alertController));
app.use("/api/patients", createPatientRoutes(patientController));

// Middleware pour passer io aux contrôleurs
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Gestion des WebSockets
const socketHandlers = new SocketHandlers(alertService, patientService);
socketHandlers.handleConnection(io);

// Démarrage du serveur
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║           🏥 SERVEUR GLUCO-PLUS DÉMARRÉ                  ║
╚═══════════════════════════════════════════════════════════╝

📡 Serveur en écoute sur le port ${PORT}
🌐 API REST: http://localhost:${PORT}/api
🔌 WebSocket: http://localhost:${PORT}

📊 Endpoints disponibles:
   - GET  /api/status        → Statut du serveur
   - POST /api/mesures       → Enregistrer une mesure
   - GET  /api/mesures       → Récupérer les mesures
   - GET  /api/alertes       → Récupérer les alertes
   - PUT  /api/alertes/:id/vue → Marquer alerte comme vue
   - GET  /api/patients      → Liste des patients

⚕️  Architecture SOLID implémentée:
   - Modèles séparés (Patient, Measurement, Alert)
   - Services métier (GlucoseService, PatientService, etc.)
   - Contrôleurs pour la logique HTTP
   - Routes modulaires
   - Gestion WebSocket séparée

✨ Prêt à recevoir des mesures glycémiques...
  `);
});
