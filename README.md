# Planning Quotidien - Linear

Une application Next.js moderne qui génère automatiquement un planning quotidien basé sur vos issues Linear, avec une interface épurée permettant la réorganisation manuelle et l'ajout de nouvelles tâches.

## Fonctionnalités

- 🔐 **Authentification Linear** : Connexion sécurisée avec votre clé API Linear
- 📋 **Synchronisation automatique** : Récupération de toutes vos issues assignées depuis Linear
- 🤖 **Planification intelligente** : Génération automatique du planning basée sur la priorité, les deadlines et le temps estimé
- 🎯 **Drag & Drop** : Réorganisation manuelle des tâches par glisser-déposer
- ➕ **Création de tâches** : Création directe de nouvelles issues dans Linear depuis l'application
- ⚙️ **Personnalisation** : Configuration des horaires de travail, pauses et préférences de planification
- 🎨 **Design moderne** : Interface épurée inspirée des meilleures pratiques UX/UI

## Installation

1. Clonez le repository :
```bash
git clone <votre-repo>
cd brams-planning
```

2. Installez les dépendances :
```bash
npm install
```

3. Lancez le serveur de développement :
```bash
npm run dev
```

4. Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## Configuration

### Clé API Linear

1. Connectez-vous à votre compte Linear
2. Allez dans **Paramètres → Compte → API**
3. Créez une nouvelle clé API personnelle
4. Copiez la clé et entrez-la dans l'application lors de la première connexion

La clé est stockée localement dans votre navigateur pour une utilisation future.

## Utilisation

### Synchronisation des tâches

1. Cliquez sur le bouton **"Synchroniser"** pour récupérer vos issues assignées depuis Linear
2. Les tâches sont automatiquement triées et planifiées selon vos préférences

### Personnalisation du planning

1. Cliquez sur **"⚙️ Paramètres"** pour accéder à la configuration
2. Configurez vos horaires de travail (début/fin de journée)
3. Ajustez la durée des pauses entre les tâches
4. Choisissez la méthode de tri (priorité, deadline, ou mixte)
5. Activez/désactivez la planification automatique

### Réorganisation des tâches

- Glissez-déposez les cartes de tâches pour les réorganiser
- Les heures sont automatiquement recalculées après chaque réorganisation

### Création de nouvelles tâches

- Un créneau "Créer de nouvelles tâches" apparaît automatiquement quand :
  - Il reste moins de 3 tâches planifiées, OU
  - Il reste moins de 2 heures dans votre journée
- Cliquez sur ce créneau pour ouvrir un formulaire de création
- Sélectionnez l'équipe, entrez le titre et la description
- La tâche est créée directement dans Linear

## Technologies utilisées

- **Next.js 14+** (App Router) avec TypeScript
- **Linear SDK** pour l'intégration API
- **Tailwind CSS** pour le design
- **Framer Motion** pour les animations
- **@dnd-kit** pour le drag & drop
- **Zustand** pour la gestion d'état
- **date-fns** pour la manipulation des dates

## Structure du projet

```
brams-planning/
├── app/                    # Pages Next.js
├── components/             # Composants React
│   ├── linear/            # Composants Linear (auth, sync)
│   ├── planning/          # Composants de planning
│   └── ui/                # Composants UI de base
├── lib/                    # Logique métier
│   ├── linear/            # Client et requêtes Linear
│   ├── planning/          # Algorithme de planification
│   └── utils/             # Utilitaires
├── store/                  # État global (Zustand)
└── types/                  # Types TypeScript
```

## Algorithme de planification

L'algorithme de planification utilise plusieurs critères :

1. **Tri initial** : Les issues sont triées par :
   - Priorité (High → Low)
   - Deadline (plus urgent en premier)
   - Méthode mixte (combinaison des deux)

2. **Allocation temporelle** : 
   - Utilise les estimates Linear si disponibles (1 point = 1h)
   - Sinon, durée par défaut basée sur la priorité

3. **Optimisation** :
   - Distribution intelligente sur la journée
   - Pauses configurables entre les tâches
   - Gestion des dépassements de journée

## Développement

### Commandes disponibles

- `npm run dev` - Lance le serveur de développement
- `npm run build` - Compile l'application pour la production
- `npm run start` - Lance l'application en mode production
- `npm run lint` - Vérifie le code avec Biome
- `npm run format` - Formate le code avec Biome

## Licence

MIT
