# PrepGenius

SaaS d'aide aux révisions étudiantes propulsé par Claude (Anthropic). Analyse les sujets passés des examens (BAC, BTS, Sciences Po, PASS, CPGE, concours), estime la probabilité d'apparition des thèmes, génère exercices et plans de révision personnalisés.

> ⚠️ PrepGenius **estime** des probabilités à partir de l'historique. Il ne **prédit** pas les sujets exacts.

## Stack

- **Next.js 14** (App Router) + TypeScript + Tailwind
- **Firebase** : Auth (email + Google), Firestore (données)
- **Firebase Admin** : routes serveur sécurisées
- **Stripe** : abonnements (Free / Pro 9.99€ / Elite 19.99€) + Customer Portal
- **Anthropic Claude** (`claude-sonnet-4-6`) : génération d'exercices, analyse, planning

## Pages

| Route | Rôle |
|---|---|
| `/` | Landing publique |
| `/pricing` | Tarifs + checkout Stripe |
| `/login`, `/signup` | Authentification |
| `/dashboard` | Stats + actions rapides |
| `/exams` | Sujets passés + analyse de probabilités par thème |
| `/exercises` | Génération + entraînement question par question |
| `/simulation` | Examen blanc avec timer (Pro+) |
| `/planning` | Plan 7 ou 30 jours généré par IA (Pro+) |
| `/settings` | Profil, abonnement, suppression de compte |

## Configuration

### 1. Variables d'environnement

Copie `.env.local.example` en `.env.local` et remplis :

```bash
cp .env.local.example .env.local
```

#### Firebase
1. Crée un projet sur [Firebase Console](https://console.firebase.google.com/).
2. Active **Authentication** → Email/Password + Google.
3. Active **Firestore** en mode production.
4. Récupère la config Web (clé publique) → variables `NEXT_PUBLIC_FIREBASE_*`.
5. Génère un compte de service (Project Settings → Service Accounts → Generate new private key) → variables `FIREBASE_ADMIN_*`. Pour la `PRIVATE_KEY`, garde les `\n` littéraux entre guillemets.

#### Stripe
1. Crée un compte sur [Stripe](https://dashboard.stripe.com/).
2. Crée 2 produits + prix mensuels récurrents : "PrepGenius Pro" (9.99€) et "PrepGenius Elite" (19.99€).
3. Récupère les `price_*` ID → `STRIPE_PRICE_PRO_MONTHLY` et `STRIPE_PRICE_ELITE_MONTHLY`.
4. Récupère `STRIPE_SECRET_KEY` et `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
5. Configure le webhook : URL `https://TON_DOMAINE/api/stripe/webhook`, évènements `checkout.session.completed`, `customer.subscription.*`. Récupère `STRIPE_WEBHOOK_SECRET`.

En local pour tester le webhook : `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

#### Anthropic
1. Crée une clé sur [console.anthropic.com](https://console.anthropic.com/) → `ANTHROPIC_API_KEY`.

### 2. Règles de sécurité Firestore

Déploie les règles fournies :

```bash
firebase deploy --only firestore:rules
```

Ou colle le contenu de `firestore.rules` dans Firebase Console → Firestore → Rules.

### 3. Index Firestore

Créés automatiquement au premier appel (Firebase suggère un lien dans la console d'erreur), ou déploie `firestore.indexes.json` :

```bash
firebase deploy --only firestore:indexes
```

### 4. Seed (optionnel, données de démo)

```bash
npm run seed
```

Insère ~22 sujets passés (BAC Maths, BAC PC, Sciences Po, PASS, etc.).

## Développement

```bash
npm install
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

## Déploiement (Vercel)

1. Push sur GitHub.
2. Importe le projet sur Vercel.
3. Renseigne toutes les variables d'environnement (mêmes que `.env.local`).
4. Déploie.
5. Mets à jour `NEXT_PUBLIC_APP_URL` avec l'URL Vercel et l'URL du webhook Stripe.

## Sécurité

- ✅ Routes API protégées (middleware + Firebase Admin token verification)
- ✅ Règles Firestore : owner-only, plan/Stripe non éditables côté client
- ✅ Headers sécurité (HSTS, X-Frame, Permissions-Policy)
- ✅ Validation des entrées via Zod
- ✅ Rate-limit applicatif via plans (limites mensuelles)
- ✅ Webhook Stripe : signature vérifiée, raw body
- ✅ Pas d'écriture client sur `examSubjects` (admin-only)

## Disclaimer

PrepGenius est un outil d'**aide à la révision**. Les probabilités calculées reposent sur la fréquence et la récurrence des thèmes dans l'historique. Elles n'engagent pas l'examinateur. Révise toujours l'ensemble du programme.
