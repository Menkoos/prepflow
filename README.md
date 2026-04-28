<div align="center">

# PrepFlow

### SaaS de révision intelligent boosté par l'IA

*Plateforme de préparation aux concours et examens (BAC, CPGE, BTS, Sciences Po, PASS) avec génération d'exercices, analyse de tendances et plans de révision personnalisés par l'IA.*

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-10-FFCA28?style=flat-square&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Stripe](https://img.shields.io/badge/Stripe-15-635BFF?style=flat-square&logo=stripe&logoColor=white)](https://stripe.com/)
[![Anthropic](https://img.shields.io/badge/Claude_API-Anthropic-D4A27F?style=flat-square)](https://www.anthropic.com/)

</div>

---

## Aperçu

**PrepFlow** est une plateforme SaaS complète conçue pour aider les étudiants français à préparer leurs concours et examens. L'application combine une base de sujets historiques avec une intégration profonde de l'IA générative (Claude d'Anthropic) pour offrir une expérience de révision personnalisée et adaptative.

> **Disclaimer** : PrepFlow **estime** des probabilités à partir de l'historique des sujets, il ne **prédit** pas les sujets exacts. Outil d'aide à la révision, à utiliser en complément du programme officiel.

---

## Fonctionnalités principales

| Fonctionnalité | Description | IA |
|---|---|:---:|
| **Analyse de tendances** | Détection des thèmes récurrents sur 10+ années de sujets passés | Oui |
| **Génération d'exercices** | Création d'exercices ciblés selon le niveau et la matière | Oui |
| **Aide par photo** | Analyse d'un exercice photographié et résolution étape par étape (vision multimodale) | Oui |
| **Plans de révision** | Planning sur 7 ou 30 jours généré selon les lacunes identifiées | Oui |
| **Mini-cours générés** | Contenus pédagogiques produits à la demande | Oui |
| **Examens blancs** | Simulation en conditions réelles avec timer et correction automatique | — |
| **Statistiques détaillées** | Progression, points forts, axes d'amélioration, séries de révision | — |
| **Système d'abonnement** | Free / Pro (9.99 €/mois) / Elite (19.99 €/mois) via Stripe | — |

---

## Stack technique

### Frontend
- **Next.js 14** (App Router) — rendu hybride SSR/CSR, optimisations natives
- **TypeScript 5.4** — typage strict
- **TailwindCSS 3.4** — design system utility-first
- **Recharts** — visualisation des statistiques
- **Lucide React** — bibliothèque d'icônes

### Backend
- **Next.js API Routes** — endpoints serverless
- **Firebase Admin SDK** — opérations sécurisées côté serveur
- **Zod** — validation des entrées
- **Middleware Next.js** — protection des routes authentifiées

### Données & Auth
- **Firebase Auth** — authentification (email/password + Google OAuth)
- **Cloud Firestore** — base de données NoSQL en temps réel
- **Firebase Storage** — stockage des fichiers utilisateurs
- **Firestore Security Rules** — règles d'accès owner-only

### IA
- **API Claude (Anthropic SDK)** — modèle `claude-sonnet-4-6`
- **Vision multimodale** — analyse d'images d'exercices
- **Prompt caching** — optimisation des coûts d'inférence
- 6 endpoints IA dédiés (`/api/ai/*`)

### Paiement
- **Stripe** — gestion des abonnements multi-paliers
- **Webhooks Stripe** — synchronisation automatique des plans
- **Customer Portal** — gestion d'abonnement self-service

---

## Architecture

```
prepflow/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── (auth)/              # Routes publiques (login, signup)
│   │   ├── (dashboard)/         # Routes protégées (dashboard, exercices, planning, simulation)
│   │   ├── admin/               # Panneau d'administration
│   │   ├── api/
│   │   │   ├── ai/              # 6 endpoints IA (Claude)
│   │   │   ├── stripe/          # Checkout, portail, webhook
│   │   │   └── admin/           # APIs administrateur
│   │   └── page.tsx             # Landing page
│   ├── components/              # Composants UI réutilisables
│   ├── lib/                     # Utilitaires (firebase, stripe, anthropic)
│   ├── hooks/                   # React hooks customs
│   ├── providers/               # Contextes React
│   ├── types/                   # Définitions TypeScript
│   └── middleware.ts            # Protection des routes
├── firestore.rules              # Règles de sécurité Firestore
├── firestore.indexes.json       # Index Firestore
└── scripts/seed.ts              # Script de seed (sujets démo)
```

---

## Pages disponibles

| Route | Rôle | Accès |
|---|---|---|
| `/` | Landing publique | Public |
| `/pricing` | Tarifs et abonnement | Public |
| `/login`, `/signup` | Authentification | Public |
| `/dashboard` | Tableau de bord et stats | Authentifié |
| `/exams` | Sujets passés et analyse | Authentifié |
| `/exercises` | Entraînement guidé | Authentifié |
| `/simulation` | Examen blanc chronométré | Pro / Elite |
| `/planning` | Plan de révision IA | Pro / Elite |
| `/cours` | Mini-cours générés | Authentifié |
| `/settings` | Profil et abonnement | Authentifié |
| `/admin` | Panneau admin | Admin |

---

## Sécurité

- Routes API protégées (middleware + vérification de token Firebase Admin)
- Règles Firestore strictes : accès owner-only, champs sensibles (plan, IDs Stripe) en lecture seule côté client
- Headers de sécurité : HSTS, X-Frame-Options, Permissions-Policy
- Validation des entrées utilisateur via Zod
- Rate-limit applicatif via les quotas par plan
- Vérification cryptographique des webhooks Stripe (raw body + signature)
- Aucun secret commité dans le repository

---

## Démarrage rapide

### Prérequis
- Node.js 18+
- Compte Firebase (gratuit)
- Compte Stripe (mode test)
- Clé API Anthropic

### Installation

```bash
git clone https://github.com/<your-username>/prepflow.git
cd prepflow
npm install
cp .env.local.example .env.local
# Remplir .env.local avec vos clés
npm run dev
```

L'application est disponible sur [http://localhost:3000](http://localhost:3000).

### Configuration détaillée

Voir le fichier [`.env.local.example`](./.env.local.example) pour la liste complète des variables d'environnement (Firebase Client + Admin, Stripe, Anthropic, App).

**Étapes principales** :
1. Créer un projet Firebase, activer Auth (Email + Google) et Firestore
2. Créer 2 produits Stripe (Pro et Elite) avec prix mensuels récurrents
3. Configurer un webhook Stripe pour `/api/stripe/webhook`
4. Obtenir une clé API sur [console.anthropic.com](https://console.anthropic.com/)
5. Déployer les règles Firestore : `firebase deploy --only firestore:rules`

### Scripts disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Lance le serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Démarre le serveur de production |
| `npm run lint` | Vérifie le code (ESLint) |
| `npm run typecheck` | Vérifie le typage strict |
| `npm run seed` | Insère les sujets de démonstration en base |

---

## Déploiement

Le projet est conçu pour être déployé sur **Vercel** :

1. Pousser le repository sur GitHub
2. Importer le projet sur [vercel.com](https://vercel.com)
3. Renseigner les variables d'environnement
4. Mettre à jour `NEXT_PUBLIC_APP_URL` et l'URL du webhook Stripe avec l'URL de production

---

## Auteur

**Sofiane Lebdaoui**
Étudiant ingénieur à l'ISEP Paris (cycle ingénieur — Informatique & Réseaux)
Issu de classe préparatoire MPSI / MP

[LinkedIn](https://www.linkedin.com/in/sofiane-lebdaoui-a5b051369/)

---

## Licence

Distribué sous licence **MIT**. Voir [`LICENSE`](./LICENSE) pour plus de détails.
