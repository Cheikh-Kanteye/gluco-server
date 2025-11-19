# Schéma de Données - Gluco-Plus

## Vue d'ensemble

Le système Gluco-Plus comprend deux applications principales :

- **Application mobile** : Pour les patients (suivi glycémique, rappels médicaments, etc.)
- **Dashboard web** : Pour les médecins (monitoring patients, gestion alertes, etc.)

## Collections MongoDB

### 1. Users (Utilisateurs)

Collection principale pour l'authentification et les informations de base.

```javascript
{
  _id: ObjectId,
  email: String (unique, required),
  password: String (hashed, required),
  role: String (enum: ['patient', 'doctor'], required),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date,

  // Champs spécifiques selon le rôle
  profile: {
    firstName: String (required),
    lastName: String (required),
    dateOfBirth: Date,
    phone: String,
    avatar: String (URL),

    // Pour les patients
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String
    },

    // Pour les médecins
    specialty: String,
    licenseNumber: String,
    clinic: {
      name: String,
      address: String,
      phone: String
    }
  },

  // Préférences et paramètres
  preferences: {
    language: String (default: 'fr'),
    notifications: {
      email: Boolean (default: true),
      push: Boolean (default: true),
      sms: Boolean (default: false)
    },
    theme: String (default: 'light')
  },

  // Métadonnées de sécurité
  security: {
    lastLogin: Date,
    failedAttempts: Number (default: 0),
    lockedUntil: Date,
    passwordResetToken: String,
    passwordResetExpires: Date
  }
}
```

### 2. Patients (Informations médicales détaillées)

Informations médicales spécifiques aux patients.

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'users', required),
  medicalInfo: {
    diabetesType: String (enum: ['type1', 'type2', 'gestational']),
    diagnosisDate: Date,
    treatingDoctor: ObjectId (ref: 'users'),
    medicalHistory: [String], // Conditions médicales associées
    allergies: [String],
    medications: [{
      name: String,
      dosage: String,
      frequency: String,
      startDate: Date,
      endDate: Date,
      prescribedBy: ObjectId (ref: 'users')
    }]
  },

  // Seuils personnalisés (si différents des valeurs par défaut)
  customThresholds: {
    hypoglycemiaSevere: Number (default: 54),
    hypoglycemia: Number (default: 70),
    hyperglycemia: Number (default: 180),
    hyperglycemiaSevere: Number (default: 250)
  },

  // Statistiques calculées
  stats: {
    totalMeasurements: Number (default: 0),
    averageGlucose: Number,
    timeInRange: Number, // Pourcentage
    lastMeasurement: Date,
    streakDays: Number // Jours consécutifs de mesures
  },

  createdAt: Date,
  updatedAt: Date
}
```

### 3. Measurements (Mesures glycémiques)

Enregistrements des mesures de glycémie.

```javascript
{
  _id: ObjectId,
  patientId: ObjectId (ref: 'patients', required),
  deviceId: String, // ID du dispositif de mesure
  deviceType: String (enum: ['glucometer', 'cgm', 'manual']),

  // Valeurs mesurées
  glucoseValue: Number (required, mg/dL),
  unit: String (default: 'mg/dL'),

  // Contexte de la mesure
  context: {
    mealContext: String (enum: ['fasting', 'before_meal', 'after_meal', 'bedtime', 'other']),
    mealType: String (enum: ['breakfast', 'lunch', 'dinner', 'snack']),
    exercise: Boolean,
    stress: Boolean,
    illness: Boolean,
    notes: String
  },

  // Métadonnées
  measuredAt: Date (required),
  recordedAt: Date (default: now),
  timezone: String,

  // Évaluation automatique
  riskAssessment: {
    level: String (enum: ['normal', 'warning', 'danger']),
    type: String,
    urgency: String,
    thresholds: {
      hypoglycemiaSevere: Number,
      hypoglycemia: Number,
      hyperglycemia: Number,
      hyperglycemiaSevere: Number
    }
  },

  // Synchronisation
  syncStatus: String (enum: ['pending', 'synced', 'failed']),
  source: String (enum: ['mobile_app', 'device_sync', 'manual_entry'])
}
```

### 4. Alerts (Alertes)

Alertes générées automatiquement ou manuellement.

```javascript
{
  _id: ObjectId,
  patientId: ObjectId (ref: 'patients', required),
  measurementId: ObjectId (ref: 'measurements'), // Si liée à une mesure

  // Type et sévérité
  type: String (enum: ['glucose_high', 'glucose_low', 'missed_measurement', 'medication_reminder', 'appointment_reminder', 'manual']),
  severity: String (enum: ['low', 'medium', 'high', 'critical'], required),

  // Contenu
  title: String (required),
  message: String (required),
  data: Object, // Données supplémentaires (valeur glucose, etc.)

  // Statut
  status: String (enum: ['active', 'acknowledged', 'resolved', 'dismissed'], default: 'active'),
  acknowledgedBy: ObjectId (ref: 'users'), // Médecin qui a acquitté
  acknowledgedAt: Date,
  resolvedAt: Date,

  // Notifications
  notifications: [{
    type: String (enum: ['push', 'email', 'sms']),
    sentAt: Date,
    delivered: Boolean,
    read: Boolean
  }],

  // Métadonnées
  createdAt: Date (default: now),
  updatedAt: Date,
  expiresAt: Date // Pour les alertes temporaires
}
```

### 5. Appointments (Rendez-vous)

Gestion des rendez-vous médicaux.

```javascript
{
  _id: ObjectId,
  patientId: ObjectId (ref: 'patients', required),
  doctorId: ObjectId (ref: 'users', required),

  // Détails du rendez-vous
  title: String (required),
  description: String,
  type: String (enum: ['consultation', 'follow_up', 'emergency', 'teleconsultation']),

  // Programmation
  scheduledAt: Date (required),
  duration: Number (minutes, default: 30),
  status: String (enum: ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show']),

  // Lieu
  location: {
    type: String (enum: ['clinic', 'teleconsultation', 'home_visit']),
    address: String,
    meetingLink: String // Pour téléconsultation
  },

  // Suivi
  notes: String,
  diagnosis: String,
  treatment: String,
  nextAppointment: Date,

  // Notifications
  reminders: [{
    type: String (enum: ['email', 'sms', 'push']),
    scheduledAt: Date,
    sentAt: Date
  }],

  createdAt: Date,
  updatedAt: Date
}
```

### 6. Medications (Médicaments)

Suivi des prescriptions et prises de médicaments.

```javascript
{
  _id: ObjectId,
  patientId: ObjectId (ref: 'patients', required),
  prescribedBy: ObjectId (ref: 'users', required),

  // Informations médicament
  name: String (required),
  genericName: String,
  dosage: String (required),
  form: String (enum: ['tablet', 'injection', 'liquid', 'patch', 'other']),
  strength: String,

  // Prescription
  frequency: String (required), // "2x par jour", "tous les matins", etc.
  instructions: String,
  startDate: Date (required),
  endDate: Date,
  refills: Number,
  quantity: Number,

  // Suivi des prises
  schedule: [{
    time: String, // "08:00", "14:00", etc.
    taken: Boolean (default: false),
    takenAt: Date,
    skipped: Boolean,
    notes: String
  }],

  // Alertes et rappels
  reminders: {
    enabled: Boolean (default: true),
    advanceNotice: Number (minutes, default: 15)
  },

  // Statut
  status: String (enum: ['active', 'completed', 'discontinued', 'paused']),
  discontinuedAt: Date,
  discontinuedReason: String,

  createdAt: Date,
  updatedAt: Date
}
```

### 7. ChatMessages (Messages de chat)

Communication entre patients et médecins.

```javascript
{
  _id: ObjectId,
  conversationId: ObjectId (ref: 'conversations', required),
  senderId: ObjectId (ref: 'users', required),
  recipientId: ObjectId (ref: 'users', required),

  // Contenu
  content: String (required),
  type: String (enum: ['text', 'image', 'file', 'measurement_share']),
  attachments: [{
    type: String,
    url: String,
    filename: String,
    size: Number
  }],

  // Métadonnées
  sentAt: Date (default: now),
  readAt: Date,
  delivered: Boolean (default: false),

  // Pour les messages spéciaux
  metadata: {
    measurementId: ObjectId, // Si partage de mesure
    alertId: ObjectId, // Si lié à une alerte
    appointmentId: ObjectId // Si lié à un RDV
  }
}
```

### 8. Conversations (Conversations)

Gestion des discussions patient-médecin.

```javascript
{
  _id: ObjectId,
  participants: [ObjectId] (ref: 'users', required, min: 2),
  type: String (enum: ['patient_doctor', 'emergency']),

  // Métadonnées
  lastMessage: {
    content: String,
    sentAt: Date,
    senderId: ObjectId
  },
  unreadCount: Map, // { userId: count }

  // Statut
  status: String (enum: ['active', 'archived', 'blocked']),
  priority: String (enum: ['normal', 'urgent', 'emergency']),

  createdAt: Date,
  updatedAt: Date
}
```

### 9. EmergencyContacts (Contacts d'urgence)

Contacts d'urgence pour chaque patient.

```javascript
{
  _id: ObjectId,
  patientId: ObjectId (ref: 'patients', required),

  // Informations contact
  name: String (required),
  relationship: String (required),
  phone: String (required),
  email: String,
  address: String,

  // Permissions
  permissions: {
    call: Boolean (default: true),
    location: Boolean (default: false),
    medicalInfo: Boolean (default: false)
  },

  // Métadonnées
  isPrimary: Boolean (default: false),
  addedAt: Date,
  lastNotified: Date
}
```

### 10. DeviceSync (Synchronisation appareils)

Gestion de la synchronisation avec les appareils médicaux.

```javascript
{
  _id: ObjectId,
  patientId: ObjectId (ref: 'patients', required),
  deviceId: String (required),
  deviceType: String (required),
  deviceModel: String,

  // Configuration
  syncInterval: Number (minutes),
  lastSync: Date,
  syncStatus: String (enum: ['active', 'inactive', 'error']),

  // Métadonnées
  apiKey: String, // Pour API tierces
  firmwareVersion: String,
  batteryLevel: Number,

  createdAt: Date,
  updatedAt: Date
}
```

## Relations et Index

### Index recommandés

```javascript
// Users
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });

// Patients
db.patients.createIndex({ userId: 1 }, { unique: true });
db.patients.createIndex({ "medicalInfo.treatingDoctor": 1 });

// Measurements
db.measurements.createIndex({ patientId: 1 });
db.measurements.createIndex({ measuredAt: -1 });
db.measurements.createIndex({ patientId: 1, measuredAt: -1 });

// Alerts
db.alerts.createIndex({ patientId: 1 });
db.alerts.createIndex({ status: 1 });
db.alerts.createIndex({ severity: 1 });
db.alerts.createIndex({ createdAt: -1 });

// Appointments
db.appointments.createIndex({ patientId: 1 });
db.appointments.createIndex({ doctorId: 1 });
db.appointments.createIndex({ scheduledAt: 1 });

// Medications
db.medications.createIndex({ patientId: 1 });
db.medications.createIndex({ status: 1 });

// Chat
db.chatmessages.createIndex({ conversationId: 1 });
db.chatmessages.createIndex({ sentAt: -1 });
db.conversations.createIndex({ participants: 1 });
```

## Considérations de sécurité

### Chiffrement des données sensibles

- Mots de passe : bcrypt
- Données médicales sensibles : AES-256
- Communications : TLS 1.3

### Conformité RGPD/HIPAA

- Consentement explicite pour traitement des données
- Droit à l'effacement
- Audit logs pour accès aux données médicales
- Anonymisation pour analyses statistiques

### Authentification et autorisation

- JWT tokens avec expiration courte
- Refresh tokens pour sessions longues
- Role-based access control (RBAC)
- Multi-factor authentication pour médecins

## Migration depuis le stockage en mémoire

Pour migrer depuis l'implémentation actuelle :

1. Créer les collections MongoDB
2. Implémenter les repositories pour remplacer les Map/Set en mémoire
3. Ajouter la validation des données avec Mongoose ou Joi
4. Implémenter la gestion des erreurs et logging
5. Ajouter les migrations de données existantes

Ce schéma fournit une base solide pour une application médicale scalable et sécurisée.
