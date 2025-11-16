# Serveur Gluco-Plus

Serveur Node.js pour la communication entre l'application mobile React Native (rn-gluco-plus) et le dashboard médecin (gluco-dashboard).

## Fonctionnalités

- 📊 Réception des mesures glycémiques des patients
- 🚨 Détection automatique des valeurs dangereuses
- 📡 Notifications en temps réel via WebSocket (Socket.IO)
- 💾 Stockage en mémoire des mesures et alertes
- ⚕️ API REST pour le dashboard médecin

## Installation

```bash
cd gluco-server
npm install
```

## Démarrage

```bash
npm start
```

Le serveur démarre sur le port **3001** par défaut.

## Test du serveur

Pour tester le serveur avec des données simulées :

```bash
npm test
```

Ce script va :
- Envoyer plusieurs mesures glycémiques de test
- Simuler des cas normaux, d'hypoglycémie et d'hyperglycémie
- Créer des alertes automatiques
- Afficher un résumé des alertes générées

## Seuils glycémiques

| Condition | Valeur (mg/dL) | Niveau d'alerte |
|-----------|---------------|-----------------|
| Hypoglycémie sévère | < 54 | CRITIQUE (danger) |
| Hypoglycémie | 54-70 | MODÉRÉE (warning) |
| Normal | 70-180 | Aucune |
| Hyperglycémie | 180-250 | MODÉRÉE (warning) |
| Hyperglycémie sévère | > 250 | CRITIQUE (danger) |

## API REST

### `GET /api/status`
Obtenir le statut du serveur

**Réponse :**
```json
{
  "status": "OK",
  "timestamp": "2025-11-16T...",
  "connectedClients": 2,
  "patientsActifs": 5,
  "totalMesures": 42,
  "alertesActives": 3
}
```

### `POST /api/mesures`
Enregistrer une nouvelle mesure glycémique

**Body :**
```json
{
  "patientId": "patient_001",
  "nom": "Dupont",
  "prenom": "Jean",
  "valeurGlucose": 95
}
```

**Réponse :**
```json
{
  "success": true,
  "mesure": {
    "id": "mesure_...",
    "patientId": "patient_001",
    "valeurGlucose": 95,
    "timestamp": "2025-11-16T...",
    "risque": {
      "niveau": "normal",
      "type": "normale",
      "urgence": "aucune"
    }
  },
  "alerteCreee": false
}
```

### `GET /api/mesures?patientId=xxx&limit=10`
Récupérer les mesures (filtrable par patient et limité)

### `GET /api/alertes?nonVues=true&patientId=xxx`
Récupérer les alertes (filtrable par statut et patient)

### `PUT /api/alertes/:id/vue`
Marquer une alerte comme vue

### `GET /api/patients`
Récupérer la liste des patients avec statistiques

## WebSocket Events

### Côté Client (Dashboard médecin)

**Se connecter :**
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3001');

// S'identifier comme médecin
socket.emit('medecin-connecte', { nom: 'Dr. Martin' });
```

**Écouter les événements :**
```javascript
// Nouvelle alerte reçue
socket.on('nouvelle-alerte', (alerte) => {
  console.log('ALERTE!', alerte);
  // Afficher notification, jouer un son, etc.
});

// Nouvelle mesure enregistrée
socket.on('nouvelle-mesure', (mesure) => {
  console.log('Nouvelle mesure:', mesure);
});

// Alertes initiales au chargement
socket.on('alertes-initiales', (alertes) => {
  console.log('Alertes non vues:', alertes);
});

// Message de bienvenue
socket.on('bienvenue', (data) => {
  console.log(data.message);
  console.log(`Alertes en attente: ${data.alertesEnAttente}`);
});
```

## Intégration

### App Mobile (React Native)

```typescript
// src/services/api.ts
const API_URL = 'http://localhost:3001/api';

export async function envoyerMesureGlycemique(
  patientId: string,
  valeurGlucose: number,
  nom: string,
  prenom: string
) {
  const response = await fetch(`${API_URL}/mesures`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      patientId,
      valeurGlucose,
      nom,
      prenom
    })
  });

  return response.json();
}
```

### Dashboard Médecin (React Web)

```typescript
// src/hooks/useAlertes.ts
import { useEffect, useState } from 'react';
import io from 'socket.io-client';

export function useAlertes() {
  const [alertes, setAlertes] = useState([]);

  useEffect(() => {
    const socket = io('http://localhost:3001');

    socket.on('nouvelle-alerte', (alerte) => {
      setAlertes(prev => [alerte, ...prev]);
      // Afficher notification
      new Notification(`Alerte ${alerte.risque.type}`, {
        body: `Patient: ${alerte.patient.nom} - ${alerte.valeurGlucose} mg/dL`
      });
    });

    socket.on('alertes-initiales', (alertesInit) => {
      setAlertes(alertesInit);
    });

    return () => socket.disconnect();
  }, []);

  return alertes;
}
```

## Structure du projet

```
gluco-server/
├── index.js              # Serveur principal
├── test-simulation.js    # Script de test
├── package.json
├── .env.example
└── README.md
```

## Technologies utilisées

- **Express** - Framework web
- **Socket.IO** - Communication WebSocket en temps réel
- **CORS** - Gestion des requêtes cross-origin
- **Axios** - Client HTTP pour les tests

## Développement

Le serveur stocke les données en mémoire. Pour un environnement de production, il faudrait :
- Ajouter une base de données (MongoDB, PostgreSQL)
- Implémenter l'authentification JWT
- Ajouter la validation des données avec Zod
- Gérer la persistance des données
- Ajouter des logs structurés

## Licence

ISC
