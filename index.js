const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Configuration des seuils glycémiques (en mg/dL)
const GLUCOSE_THRESHOLDS = {
  HYPOGLYCEMIE_SEVERE: 54,    // < 54 mg/dL
  HYPOGLYCEMIE: 70,            // 54-70 mg/dL
  NORMAL_MIN: 70,              // 70 mg/dL
  NORMAL_MAX: 180,             // 180 mg/dL
  HYPERGLYCEMIE: 180,          // 180-250 mg/dL
  HYPERGLYCEMIE_SEVERE: 250    // > 250 mg/dL
};

// Stockage en mémoire des patients et mesures
const patients = new Map();
const mesures = [];
const alertes = [];

// Fonction pour déterminer le niveau de risque
function evaluerRisque(valeurGlucose) {
  if (valeurGlucose < GLUCOSE_THRESHOLDS.HYPOGLYCEMIE_SEVERE) {
    return { niveau: 'danger', type: 'hypoglycémie sévère', urgence: 'critique' };
  } else if (valeurGlucose < GLUCOSE_THRESHOLDS.HYPOGLYCEMIE) {
    return { niveau: 'warning', type: 'hypoglycémie', urgence: 'modérée' };
  } else if (valeurGlucose > GLUCOSE_THRESHOLDS.HYPERGLYCEMIE_SEVERE) {
    return { niveau: 'danger', type: 'hyperglycémie sévère', urgence: 'critique' };
  } else if (valeurGlucose > GLUCOSE_THRESHOLDS.HYPERGLYCEMIE) {
    return { niveau: 'warning', type: 'hyperglycémie', urgence: 'modérée' };
  } else {
    return { niveau: 'normal', type: 'normale', urgence: 'aucune' };
  }
}

// Routes API

// GET - Status du serveur
app.get('/api/status', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Serveur Gluco-Plus actif',
    timestamp: new Date().toISOString(),
    connectedClients: io.engine.clientsCount,
    patientsActifs: patients.size,
    totalMesures: mesures.length,
    alertesActives: alertes.filter(a => !a.vue).length
  });
});

// POST - Enregistrer une nouvelle mesure glycémique
app.post('/api/mesures', (req, res) => {
  const { patientId, valeurGlucose, nom, prenom } = req.body;

  // Validation
  if (!patientId || !valeurGlucose) {
    return res.status(400).json({
      error: 'patientId et valeurGlucose sont requis'
    });
  }

  // Créer ou mettre à jour le patient
  if (!patients.has(patientId)) {
    patients.set(patientId, {
      id: patientId,
      nom: nom || 'Inconnu',
      prenom: prenom || '',
      derniereConnexion: new Date().toISOString()
    });
  }

  // Créer la mesure
  const mesure = {
    id: `mesure_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    patientId,
    valeurGlucose: parseFloat(valeurGlucose),
    timestamp: new Date().toISOString(),
    patient: patients.get(patientId)
  };

  // Évaluer le risque
  const risque = evaluerRisque(mesure.valeurGlucose);
  mesure.risque = risque;

  // Stocker la mesure
  mesures.push(mesure);

  // Si la mesure est dangereuse, créer une alerte
  if (risque.niveau === 'danger' || risque.niveau === 'warning') {
    const alerte = {
      id: `alerte_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      mesureId: mesure.id,
      patientId,
      patient: patients.get(patientId),
      valeurGlucose: mesure.valeurGlucose,
      risque,
      timestamp: new Date().toISOString(),
      vue: false,
      acquittee: false
    };

    alertes.push(alerte);

    // Notifier tous les médecins connectés via WebSocket
    io.emit('nouvelle-alerte', alerte);

    console.log(`🚨 ALERTE ${risque.urgence.toUpperCase()} - Patient: ${patients.get(patientId).nom} ${patients.get(patientId).prenom}, Glucose: ${mesure.valeurGlucose} mg/dL (${risque.type})`);
  }

  // Notifier de la nouvelle mesure
  io.emit('nouvelle-mesure', mesure);

  res.status(201).json({
    success: true,
    mesure,
    risque,
    alerteCreee: risque.niveau === 'danger' || risque.niveau === 'warning'
  });
});

// GET - Récupérer toutes les alertes
app.get('/api/alertes', (req, res) => {
  const { nonVues, patientId } = req.query;

  let alertesFiltrees = [...alertes];

  if (nonVues === 'true') {
    alertesFiltrees = alertesFiltrees.filter(a => !a.vue);
  }

  if (patientId) {
    alertesFiltrees = alertesFiltrees.filter(a => a.patientId === patientId);
  }

  // Trier par date décroissante
  alertesFiltrees.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  res.json(alertesFiltrees);
});

// PUT - Marquer une alerte comme vue
app.put('/api/alertes/:id/vue', (req, res) => {
  const { id } = req.params;
  const alerte = alertes.find(a => a.id === id);

  if (!alerte) {
    return res.status(404).json({ error: 'Alerte non trouvée' });
  }

  alerte.vue = true;
  alerte.vueLe = new Date().toISOString();

  // Notifier via WebSocket
  io.emit('alerte-vue', alerte);

  res.json(alerte);
});

// GET - Récupérer toutes les mesures
app.get('/api/mesures', (req, res) => {
  const { patientId, limit } = req.query;

  let mesuresFiltrees = [...mesures];

  if (patientId) {
    mesuresFiltrees = mesuresFiltrees.filter(m => m.patientId === patientId);
  }

  // Trier par date décroissante
  mesuresFiltrees.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  if (limit) {
    mesuresFiltrees = mesuresFiltrees.slice(0, parseInt(limit));
  }

  res.json(mesuresFiltrees);
});

// GET - Récupérer tous les patients
app.get('/api/patients', (req, res) => {
  const patientsArray = Array.from(patients.values());

  // Ajouter des statistiques pour chaque patient
  const patientsAvecStats = patientsArray.map(patient => {
    const mesuresPatient = mesures.filter(m => m.patientId === patient.id);
    const alertesPatient = alertes.filter(a => a.patientId === patient.id);

    return {
      ...patient,
      nombreMesures: mesuresPatient.length,
      nombreAlertes: alertesPatient.length,
      alertesNonVues: alertesPatient.filter(a => !a.vue).length,
      derniereMesure: mesuresPatient.length > 0
        ? mesuresPatient[mesuresPatient.length - 1]
        : null
    };
  });

  res.json(patientsAvecStats);
});

// WebSocket - Gestion des connexions
io.on('connection', (socket) => {
  console.log(`✅ Nouvelle connexion: ${socket.id}`);

  // Envoyer le nombre d'alertes non vues au nouveau client
  const alertesNonVues = alertes.filter(a => !a.vue);
  socket.emit('alertes-initiales', alertesNonVues);

  socket.on('disconnect', () => {
    console.log(`❌ Déconnexion: ${socket.id}`);
  });

  // Événement personnalisé pour que le médecin s'identifie
  socket.on('medecin-connecte', (data) => {
    console.log(`👨‍⚕️ Médecin connecté: ${data.nom || 'Anonyme'}`);
    socket.emit('bienvenue', {
      message: 'Connexion au serveur Gluco-Plus réussie',
      alertesEnAttente: alertes.filter(a => !a.vue).length
    });
  });
});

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

⚕️  Seuils glycémiques configurés:
   - Hypoglycémie sévère: < ${GLUCOSE_THRESHOLDS.HYPOGLYCEMIE_SEVERE} mg/dL
   - Hypoglycémie: ${GLUCOSE_THRESHOLDS.HYPOGLYCEMIE_SEVERE}-${GLUCOSE_THRESHOLDS.HYPOGLYCEMIE} mg/dL
   - Normal: ${GLUCOSE_THRESHOLDS.NORMAL_MIN}-${GLUCOSE_THRESHOLDS.NORMAL_MAX} mg/dL
   - Hyperglycémie: ${GLUCOSE_THRESHOLDS.HYPERGLYCEMIE}-${GLUCOSE_THRESHOLDS.HYPERGLYCEMIE_SEVERE} mg/dL
   - Hyperglycémie sévère: > ${GLUCOSE_THRESHOLDS.HYPERGLYCEMIE_SEVERE} mg/dL

✨ Prêt à recevoir des mesures glycémiques...
  `);
});
