# Guide d'intégration

Ce document explique comment intégrer le serveur Gluco-Plus avec l'app mobile et le dashboard médecin.

## 1. App Mobile (rn-gluco-plus)

### Étape 1: Installation de dépendances

```bash
cd rn-gluco-plus
# Socket.IO client est déjà compatible avec React Native
npm install socket.io-client
```

### Étape 2: Créer le service API

Créez le fichier `src/services/glucoApi.ts` :

```typescript
// src/services/glucoApi.ts
import io from 'socket.io-client';

const API_URL = __DEV__
  ? 'http://localhost:3001/api'  // Développement
  : 'https://votre-serveur.com/api'; // Production

const SOCKET_URL = __DEV__
  ? 'http://localhost:3001'
  : 'https://votre-serveur.com';

// Fonction pour envoyer une mesure glycémique
export async function envoyerMesureGlycemique(
  patientId: string,
  valeurGlucose: number,
  nom: string,
  prenom: string
): Promise<{
  success: boolean;
  mesure: any;
  risque: {
    niveau: 'normal' | 'warning' | 'danger';
    type: string;
    urgence: string;
  };
  alerteCreee: boolean;
}> {
  try {
    const response = await fetch(`${API_URL}/mesures`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        patientId,
        valeurGlucose,
        nom,
        prenom,
      }),
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Erreur lors de l\'envoi de la mesure:', error);
    throw error;
  }
}

// Fonction pour récupérer l'historique des mesures
export async function recupererMesures(
  patientId: string,
  limit?: number
): Promise<any[]> {
  try {
    const params = new URLSearchParams();
    params.append('patientId', patientId);
    if (limit) params.append('limit', limit.toString());

    const response = await fetch(`${API_URL}/mesures?${params}`);
    return await response.json();
  } catch (error) {
    console.error('Erreur lors de la récupération des mesures:', error);
    throw error;
  }
}

// Créer une connexion Socket.IO (optionnel pour l'app mobile)
export function creerConnexionSocket() {
  return io(SOCKET_URL, {
    transports: ['websocket'],
    reconnection: true,
  });
}
```

### Étape 3: Modifier le composant de saisie de glycémie

Dans votre écran de saisie de glycémie, ajoutez l'appel à l'API :

```typescript
// Exemple dans app/(tabs)/index.tsx ou votre écran de saisie
import { envoyerMesureGlycemique } from '@/services/glucoApi';
import { useState } from 'react';

export default function SaisieGlycemieScreen() {
  const [glucose, setGlucose] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!glucose) return;

    setLoading(true);
    try {
      const result = await envoyerMesureGlycemique(
        'patient_001', // TODO: Remplacer par l'ID réel du patient connecté
        parseFloat(glucose),
        'Dupont',      // TODO: Remplacer par le vrai nom
        'Jean'         // TODO: Remplacer par le vrai prénom
      );

      if (result.alerteCreee) {
        // Afficher un message d'alerte
        Alert.alert(
          'Attention',
          `Votre glycémie est ${result.risque.type}. Un médecin a été alerté.`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Mesure enregistrée',
          `Votre glycémie est normale (${glucose} mg/dL)`,
          [{ text: 'OK' }]
        );
      }

      setGlucose('');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'envoyer la mesure');
    } finally {
      setLoading(false);
    }
  };

  return (
    // Votre UI existante
    <View>
      <TextInput
        value={glucose}
        onChangeText={setGlucose}
        placeholder="Entrez votre glycémie (mg/dL)"
        keyboardType="numeric"
      />
      <Button
        title={loading ? 'Envoi...' : 'Enregistrer'}
        onPress={handleSubmit}
        disabled={loading}
      />
    </View>
  );
}
```

### Étape 4: Intégration avec HealthMetricCard

Vous pouvez utiliser le composant existant pour afficher la dernière mesure :

```typescript
import { HealthMetricCard } from '@/components/dashboard/HealthMetricCard';
import { Activity } from 'lucide-react-native';

// Dans votre dashboard
<HealthMetricCard
  title="Glycémie"
  value={95}
  unit="mg/dL"
  status="normal" // ou "warning" ou "danger" selon result.risque.niveau
  icon={Activity}
  onPress={() => navigation.navigate('HistoriqueGlycemie')}
/>
```

## 2. Dashboard Médecin (gluco-dashboard)

### Étape 1: Installation de Socket.IO

```bash
cd gluco-dashboard
npm install socket.io-client
```

### Étape 2: Créer un hook personnalisé pour les alertes

Créez le fichier `src/hooks/useAlertes.ts` :

```typescript
// src/hooks/useAlertes.ts
import { useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.DEV
  ? 'http://localhost:3001'
  : 'https://votre-serveur.com';

export interface Alerte {
  id: string;
  mesureId: string;
  patientId: string;
  patient: {
    id: string;
    nom: string;
    prenom: string;
  };
  valeurGlucose: number;
  risque: {
    niveau: 'normal' | 'warning' | 'danger';
    type: string;
    urgence: string;
  };
  timestamp: string;
  vue: boolean;
  acquittee: boolean;
}

export function useAlertes() {
  const [alertes, setAlertes] = useState<Alerte[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket'],
      reconnection: true,
    });

    newSocket.on('connect', () => {
      console.log('✅ Connecté au serveur Gluco-Plus');
      setConnected(true);
      newSocket.emit('medecin-connecte', { nom: 'Dr. Martin' });
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Déconnecté du serveur');
      setConnected(false);
    });

    newSocket.on('alertes-initiales', (alertesInit: Alerte[]) => {
      console.log('📋 Alertes initiales reçues:', alertesInit.length);
      setAlertes(alertesInit);
    });

    newSocket.on('nouvelle-alerte', (alerte: Alerte) => {
      console.log('🚨 Nouvelle alerte!', alerte);
      setAlertes(prev => [alerte, ...prev]);

      // Afficher une notification navigateur
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`Alerte ${alerte.risque.type}`, {
          body: `Patient: ${alerte.patient.nom} ${alerte.patient.prenom}\nGlycémie: ${alerte.valeurGlucose} mg/dL`,
          icon: '/favicon.ico',
          tag: alerte.id,
        });
      }
    });

    newSocket.on('alerte-vue', (alerte: Alerte) => {
      setAlertes(prev =>
        prev.map(a => (a.id === alerte.id ? alerte : a))
      );
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const marquerVue = async (alerteId: string) => {
    try {
      const response = await fetch(`${SOCKET_URL}/api/alertes/${alerteId}/vue`, {
        method: 'PUT',
      });
      const alerte = await response.json();
      setAlertes(prev =>
        prev.map(a => (a.id === alerteId ? alerte : a))
      );
    } catch (error) {
      console.error('Erreur lors du marquage de l\'alerte:', error);
    }
  };

  return {
    alertes,
    connected,
    alertesNonVues: alertes.filter(a => !a.vue),
    marquerVue,
  };
}
```

### Étape 3: Créer le composant d'affichage des alertes

Créez `src/components/AlertesList.tsx` :

```typescript
// src/components/AlertesList.tsx
import { useAlertes } from '@/hooks/useAlertes';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle } from 'lucide-react';

export function AlertesList() {
  const { alertes, alertesNonVues, connected, marquerVue } = useAlertes();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Alertes</h2>
        <div className="flex items-center gap-2">
          <Badge variant={connected ? 'default' : 'destructive'}>
            {connected ? '🟢 Connecté' : '🔴 Déconnecté'}
          </Badge>
          {alertesNonVues.length > 0 && (
            <Badge variant="destructive">
              {alertesNonVues.length} nouvelle{alertesNonVues.length > 1 ? 's' : ''}
            </Badge>
          )}
        </div>
      </div>

      {alertes.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Aucune alerte pour le moment
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {alertes.map(alerte => (
            <Card
              key={alerte.id}
              className={
                !alerte.vue
                  ? 'border-l-4 border-l-red-500 bg-red-50'
                  : 'border-l-4 border-l-gray-300'
              }
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {alerte.risque.urgence === 'critique' ? (
                      <AlertCircle className="h-5 w-5 text-red-500" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-yellow-500" />
                    )}
                    <div>
                      <CardTitle className="text-lg">
                        {alerte.patient.nom} {alerte.patient.prenom}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {new Date(alerte.timestamp).toLocaleString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  {!alerte.vue && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => marquerVue(alerte.id)}
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Marquer comme vu
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Glycémie:</span>
                    <span className="text-2xl font-bold text-red-600">
                      {alerte.valeurGlucose} mg/dL
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Type:</span>
                    <Badge
                      variant={
                        alerte.risque.urgence === 'critique'
                          ? 'destructive'
                          : 'default'
                      }
                    >
                      {alerte.risque.type}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Urgence:</span>
                    <span className="uppercase font-semibold">
                      {alerte.risque.urgence}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
```

### Étape 4: Utiliser le composant dans votre page

```typescript
// src/App.tsx ou votre page principale
import { AlertesList } from '@/components/AlertesList';

function App() {
  // Demander la permission pour les notifications
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return (
    <div className="container mx-auto p-4">
      <AlertesList />
    </div>
  );
}
```

## 3. Test complet du flux

### Démarrer tous les services

```bash
# Terminal 1: Serveur
cd gluco-server
npm start

# Terminal 2: App mobile (optionnel)
cd rn-gluco-plus
npm start

# Terminal 3: Dashboard
cd gluco-dashboard
npm run dev

# Terminal 4: Test simulation
cd gluco-server
npm test
```

### Vérifier le flux

1. Le serveur démarre sur http://localhost:3001
2. Le dashboard se connecte via WebSocket
3. Lancez `npm test` pour simuler des mesures
4. Vérifiez que les alertes apparaissent en temps réel sur le dashboard
5. Testez de marquer les alertes comme vues

## 4. Configuration pour la production

### Variables d'environnement

**gluco-server/.env**
```env
PORT=3001
NODE_ENV=production
```

**rn-gluco-plus/.env**
```env
EXPO_PUBLIC_API_URL=https://votre-serveur.com/api
EXPO_PUBLIC_SOCKET_URL=https://votre-serveur.com
```

**gluco-dashboard/.env**
```env
VITE_API_URL=https://votre-serveur.com/api
VITE_SOCKET_URL=https://votre-serveur.com
```

## 5. Améliorations futures

- [ ] Authentification JWT pour sécuriser l'API
- [ ] Base de données (MongoDB/PostgreSQL) pour la persistance
- [ ] Gestion multi-médecins et assignation des patients
- [ ] Historique des mesures avec graphiques
- [ ] Notifications push pour l'app mobile
- [ ] Export des données en PDF/CSV
