/**
 * Script de simulation pour tester le serveur Gluco-Plus
 *
 * Ce script envoie des mesures glycémiques de test au serveur
 * pour simuler différents scénarios (normal, hypoglycémie, hyperglycémie)
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

// Données de test
const patients = [
  { id: 'patient_001', nom: 'Dupont', prenom: 'Jean' },
  { id: 'patient_002', nom: 'Martin', prenom: 'Marie' },
  { id: 'patient_003', nom: 'Bernard', prenom: 'Pierre' }
];

// Scénarios de test avec différentes valeurs glycémiques
const scenarios = [
  // Scénario 1: Valeurs normales
  { patient: patients[0], valeur: 95, description: 'Glycémie normale' },
  { patient: patients[0], valeur: 120, description: 'Glycémie normale après repas' },

  // Scénario 2: Hypoglycémie légère (WARNING)
  { patient: patients[1], valeur: 65, description: 'Hypoglycémie légère - Alerte modérée' },

  // Scénario 3: Hypoglycémie sévère (DANGER)
  { patient: patients[1], valeur: 45, description: 'Hypoglycémie sévère - ALERTE CRITIQUE' },

  // Scénario 4: Hyperglycémie légère (WARNING)
  { patient: patients[2], valeur: 210, description: 'Hyperglycémie légère - Alerte modérée' },

  // Scénario 5: Hyperglycémie sévère (DANGER)
  { patient: patients[2], valeur: 280, description: 'Hyperglycémie sévère - ALERTE CRITIQUE' },

  // Scénario 6: Retour à la normale
  { patient: patients[1], valeur: 85, description: 'Retour à la normale après hypoglycémie' },
  { patient: patients[2], valeur: 140, description: 'Retour à la normale après hyperglycémie' }
];

// Fonction pour envoyer une mesure
async function envoyerMesure(scenario, index) {
  try {
    console.log(`\n📊 Test ${index + 1}/${scenarios.length}: ${scenario.description}`);
    console.log(`   Patient: ${scenario.patient.nom} ${scenario.patient.prenom}`);
    console.log(`   Glucose: ${scenario.valeur} mg/dL`);

    const response = await axios.post(`${BASE_URL}/mesures`, {
      patientId: scenario.patient.id,
      nom: scenario.patient.nom,
      prenom: scenario.patient.prenom,
      valeurGlucose: scenario.valeur
    });

    if (response.data.alerteCreee) {
      console.log(`   ⚠️  ALERTE CRÉÉE: ${response.data.risque.type} (${response.data.risque.urgence})`);
    } else {
      console.log(`   ✅ Mesure enregistrée - Niveau: ${response.data.risque.type}`);
    }

    return response.data;
  } catch (error) {
    console.error(`   ❌ Erreur:`, error.message);
    if (error.response) {
      console.error(`   Détails:`, error.response.data);
    }
  }
}

// Fonction pour vérifier le statut du serveur
async function verifierStatut() {
  try {
    const response = await axios.get(`${BASE_URL}/status`);
    console.log('\n╔═══════════════════════════════════════════════════════════╗');
    console.log('║           📡 STATUT DU SERVEUR                           ║');
    console.log('╚═══════════════════════════════════════════════════════════╝');
    console.log(`Status: ${response.data.status}`);
    console.log(`Patients actifs: ${response.data.patientsActifs}`);
    console.log(`Total mesures: ${response.data.totalMesures}`);
    console.log(`Alertes actives: ${response.data.alertesActives}`);
    console.log(`Clients connectés: ${response.data.connectedClients}`);
    return true;
  } catch (error) {
    console.error('\n❌ Impossible de se connecter au serveur');
    console.error('   Assurez-vous que le serveur est démarré (npm start)');
    return false;
  }
}

// Fonction pour afficher les alertes
async function afficherAlertes() {
  try {
    const response = await axios.get(`${BASE_URL}/alertes`);
    console.log('\n╔═══════════════════════════════════════════════════════════╗');
    console.log('║           🚨 ALERTES ENREGISTRÉES                        ║');
    console.log('╚═══════════════════════════════════════════════════════════╝');

    if (response.data.length === 0) {
      console.log('Aucune alerte enregistrée');
    } else {
      response.data.forEach((alerte, index) => {
        const emoji = alerte.risque.urgence === 'critique' ? '🔴' : '🟡';
        const statut = alerte.vue ? '✓ Vue' : '● Non vue';
        console.log(`\n${emoji} Alerte ${index + 1}:`);
        console.log(`   Patient: ${alerte.patient.nom} ${alerte.patient.prenom}`);
        console.log(`   Glucose: ${alerte.valeurGlucose} mg/dL`);
        console.log(`   Type: ${alerte.risque.type}`);
        console.log(`   Urgence: ${alerte.risque.urgence}`);
        console.log(`   Statut: ${statut}`);
        console.log(`   Date: ${new Date(alerte.timestamp).toLocaleString('fr-FR')}`);
      });
    }
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des alertes:', error.message);
  }
}

// Fonction principale
async function main() {
  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║      🧪 SIMULATION DE TEST - SERVEUR GLUCO-PLUS          ║');
  console.log('╚═══════════════════════════════════════════════════════════╝');

  // Vérifier que le serveur est accessible
  const serveurPret = await verifierStatut();
  if (!serveurPret) {
    return;
  }

  console.log('\n⏳ Envoi des mesures de test...\n');
  console.log('═══════════════════════════════════════════════════════════');

  // Envoyer les mesures avec un délai entre chaque
  for (let i = 0; i < scenarios.length; i++) {
    await envoyerMesure(scenarios[i], i);
    // Petit délai pour mieux visualiser les logs
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('\n═══════════════════════════════════════════════════════════');

  // Attendre un peu avant d'afficher les alertes
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Afficher toutes les alertes
  await afficherAlertes();

  // Afficher le statut final
  await new Promise(resolve => setTimeout(resolve, 500));
  await verifierStatut();

  console.log('\n✅ Simulation terminée !');
  console.log('\n💡 Conseils:');
  console.log('   - Vérifiez les logs du serveur pour voir les alertes en temps réel');
  console.log('   - Connectez le dashboard médecin pour voir les notifications WebSocket');
  console.log('   - Les alertes non vues sont disponibles via GET /api/alertes?nonVues=true');
}

// Gestion des erreurs non capturées
process.on('unhandledRejection', (error) => {
  console.error('\n❌ Erreur non gérée:', error.message);
  process.exit(1);
});

// Installation automatique d'axios si nécessaire
try {
  require.resolve('axios');
  main();
} catch (e) {
  console.log('\n📦 Installation d\'axios...');
  const { execSync } = require('child_process');
  execSync('npm install axios', { stdio: 'inherit' });
  console.log('✅ Axios installé, relancez le script\n');
}
