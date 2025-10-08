# GestionSalaire

Système complet de gestion des salaires et des employés avec calcul automatique basé sur les pointages.

## 📋 Description

GestionSalaire est une application web moderne développée avec React (frontend) et Node.js/Express (backend) pour la gestion complète des ressources humaines et des paies. Le système permet de gérer les employés, enregistrer les présences via QR code, calculer automatiquement les salaires selon les types de contrat, et générer les bulletins de paie.

## ✨ Fonctionnalités Principales

### 👥 Gestion des Employés
- CRUD complet des employés
- Support de différents types de contrat (FIXE, JOURNALIER, HONORAIRE)
- Génération automatique de QR codes pour les pointages
- Calcul automatique des salaires basé sur les présences

### 📱 Pointage et Présence
- Scanner QR code pour enregistrement des présences
- Validation temps réel des codes QR
- Pointage manuel en cas de problème
- Historique complet des pointages

### 💰 Gestion des Salaires
- **FIXE** : Salaire mensuel fixe
- **JOURNALIER** : Calcul basé sur jours travaillés × taux journalier
- **HONORAIRE** : Calcul basé sur heures travaillées × taux horaire
- Génération automatique des bulletins de paie
- Régénération pour nouveaux employés

### 🏢 Gestion d'Entreprise
- Multi-entreprises avec isolation des données
- Gestion des utilisateurs par entreprise
- Rôles et permissions (SUPER_ADMIN, ADMIN, CAISSIER, VIGILE)
- Personnalisation (couleurs, logo)

### 📊 Cycles de Paie
- Création de cycles mensuels
- Génération automatique des bulletins
- Régénération pour employés ajoutés postérieurement
- Clôture des cycles

### 💳 Gestion des Paiements
- Enregistrement des paiements
- Suivi partiel/complet
- Génération de reçus PDF
- Historique des transactions

## 🛠️ Technologies

### Backend
- **Node.js** + **Express.js** - API REST
- **TypeScript** - Typage statique
- **Prisma** - ORM base de données
- **MySQL** - Base de données
- **JWT** - Authentification
- **Puppeteer** - Génération PDF

### Frontend
- **React 18** - Interface utilisateur
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Axios** - Client HTTP
- **QrScanner** - Lecture QR codes

## 🚀 Démarrage Rapide

### Prérequis
- Node.js >= 18
- MySQL >= 8.0
- npm ou yarn

### Installation

1. **Cloner le repository**
   ```bash
   git clone <repository-url>
   cd gestionSalaire
   ```

2. **Backend**
   ```bash
   cd backend
   npm install
   # Configurer .env (DATABASE_URL, JWT_SECRET)
   npx prisma migrate dev
   npx prisma db seed  # Optionnel
   npm run dev
   ```

3. **Frontend**
   ```bash
   cd frontend
   npm install
   # Configurer .env (VITE_API_URL)
   npm run dev
   ```

4. **Accès**
   - Backend : `http://localhost:3000`
   - Frontend : `http://localhost:5173`

5. **Comptes de test**
   - **Super Admin** : `superadmin@test.com` / `hashedpass1`
   - **Admin Tech** : `admin@tech.com` / `hashedpass2`
   - **Caissier Tech** : `caissier@tech.com` / `hashedpass3`
   - **Admin Agro** : `admin@agro.com` / `hashedpass4`

## 📁 Structure du Projet

```
gestionSalaire/
├── backend/                 # API Backend
│   ├── src/
│   │   ├── controllers/     # Contrôleurs API
│   │   ├── services/        # Logique métier
│   │   ├── repository/      # Accès DB
│   │   ├── routes/          # Routes API
│   │   ├── middleware/      # Auth, etc.
│   │   └── index.ts         # Point d'entrée
│   ├── prisma/              # Schéma DB
│   └── README.md
├── frontend/                # Interface React
│   ├── src/
│   │   ├── components/      # Composants UI
│   │   ├── contextes/       # Contextes React
│   │   ├── api/            # Configuration API
│   │   └── App.jsx         # App principale
│   └── README.md
├── package.json            # Scripts root
└── README.md              # Ce fichier
```

## 🔐 Rôles et Permissions

| Fonctionnalité | SUPER_ADMIN | ADMIN | CAISSIER | VIGILE |
|---------------|-------------|-------|----------|--------|
| Gestion entreprises | ✅ | ❌ | ❌ | ❌ |
| CRUD employés | ✅ | ✅ | ❌ | ❌ |
| CRUD utilisateurs | ✅ | ✅ | ❌ | ❌ |
| Pointages | ✅ | ✅ | ✅ | ✅ |
| Cycles de paie | ✅ | ✅ | ❌ | ❌ |
| Bulletins | ✅ | ✅ | ✅ | ❌ |
| Paiements | ✅ | ✅ | ✅ | ❌ |

## 📊 Calcul des Salaires

### Employés FIXE
```
Salaire brut = montantBase (mensuel fixe)
Salaire net = Salaire brut (pas de déductions)
```

### Employés JOURNALIER
```
Taux journalier = montantBase
Jours travaillés = Nombre de pointages "PRESENT" dans le mois
Salaire brut = Taux journalier × Jours travaillés
Salaire net = Salaire brut
```

### Employés HONORAIRE
```
Taux horaire = montantBase
Heures travaillées = Σ(heureDepart - heureArrivee) pour tous les pointages du mois
Salaire brut = Taux horaire × Heures travaillées
Salaire net = Salaire brut
```

## 🔄 Flux de Travail

1. **Configuration** : Créer entreprise et utilisateurs
2. **Employés** : Ajouter employés avec type de contrat
3. **Pointages** : Employés scannent QR code quotidiennement
4. **Cycle Paie** : Créer cycle mensuel → Générer bulletins → Calcul automatique
5. **Paiements** : Enregistrer paiements → Générer reçus → Clôturer cycle

## 📚 API Documentation

Voir `backend/README.md` pour la documentation complète des endpoints API.

## 🎨 Interface Utilisateur

Voir `frontend/README.md` pour les détails de l'interface utilisateur.

## 🧪 Tests

```bash
# Backend
cd backend && npm test

# Frontend
cd frontend && npm test
```

## 🚀 Déploiement

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Déployer dist/ sur serveur web
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements
4. Push vers la branche
5. Ouvrir une Pull Request

## 📝 Licence

Ce projet est sous licence MIT.

## 📞 Support

Pour toute question ou problème :
- Créer une issue sur GitHub
- Consulter la documentation dans `backend/README.md` et `frontend/README.md`
