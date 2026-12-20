# TensionTché — MVP de suivi à distance des patients hypertendus

Application web installable (PWA), en français, pour ordinateur et mobile.
Next.js 14 + PostgreSQL. Prévue pour Vercel + Neon.

## Ce que fait le MVP

**Patient**
- Crée lui-même son compte (identifiant et mot de passe de son choix), choisit son médecin, donne son consentement.
- Saisit systole, diastole, pouls, prise du traitement, symptômes. Les valeurs impossibles sont refusées.
- Reçoit un retour immédiat : vert (dans la cible), orange (refaire la mesure), rouge (consigne d'urgence).
- Voit un bandeau si la mesure du jour n'est pas faite, sa courbe, son historique et les conseils du médecin.

**Médecin**
- Liste de ses patients triée par priorité : Alerte, À relancer, À surveiller, Stable.
- Dossier du patient : courbe, historique, antécédents, traitements.
- Envoie des conseils, règle les seuils d'alerte patient par patient.

**Règles d'alerte** (seuils par défaut, à valider avec le cardiologue)
- Orange : systole ≥ 140 ou diastole ≥ 90. Rouge : systole ≥ 180 ou diastole ≥ 110, ou symptômes signalés.
- Alerte : une mesure rouge dans les dernières 24 h. À relancer : aucune mesure depuis 48 h.
- À surveiller : au moins 2 mesures élevées sur 3 jours, ou dernière mesure orange.

**Pas encore dans le MVP** : rappels WhatsApp/SMS, rôles coordinateur et administrateur, bilans (rénal, hépatique, lipidique), IMC, série de jours, Bluetooth, sauvegardes automatiques, limitation des tentatives de connexion.

## Déploiement sur Vercel (environ 15 minutes)

1. **GitHub** : créez un dépôt (privé de préférence) et poussez ce dossier.
   ```
   git init && git add . && git commit -m "MVP TensionTché"
   git branch -M main
   git remote add origin https://github.com/VOTRE-COMPTE/tensiosuivi.git
   git push -u origin main
   ```
2. **Vercel** : « Add New… > Project », importez le dépôt. Framework détecté : Next.js. Ne déployez pas encore (ou déployez, la base viendra après).
3. **Base de données** : dans le projet Vercel, onglet **Storage > Create Database > Neon (Postgres)**, connectez-la au projet. Vercel ajoute la variable `DATABASE_URL` (si le nom diffère, par exemple `POSTGRES_URL`, créez `DATABASE_URL` avec la même valeur).
4. **Variables d'environnement** (Settings > Environment Variables), pour Production :
   - `SESSION_SECRET` : une chaîne aléatoire d'au moins 32 caractères (par exemple `openssl rand -base64 48`).
   - `DOCTOR_INVITE_CODE` : le code secret à donner aux médecins pour créer leur compte.
   - `APP_TZ` : `Africa/Porto-Novo` (facultatif, c'est la valeur par défaut).
5. **Redéployez** (Deployments > Redeploy). Les tables se créent toutes seules à la première visite.
6. **Premier médecin** : ouvrez `/register/medecin` avec le code d'invitation. Les patients s'inscrivent ensuite sur `/register`.
7. **Installation** : sur mobile, une fiche « Installer TensionTché » apparaît d'elle-même (une fois par semaine au plus, fermable). Sur iPhone, elle explique Partager > Sur l'écran d'accueil. Le profil propose aussi l'installation. Chrome décide seul d'autoriser l'installation selon l'usage du site.

## Données de démonstration (facultatif, jamais en production avec de vrais patients)

```
cp .env.example .env.local     # puis renseigner DATABASE_URL
npm install
npm run seed
```
Crée `medecin.demo` et 4 patients (`patient.stable`, `patient.eleve`, `patient.alerte`, `patient.oubli`), mot de passe `Demo1234!`.
Pour la démo de ce soir, utilisez une base de test séparée et ne gardez pas ces comptes en production.

## Développement local

```
npm install
cp .env.example .env.local     # renseigner DATABASE_URL, SESSION_SECRET, DOCTOR_INVITE_CODE
npm run dev                    # http://localhost:3000
```
Une base PostgreSQL locale ou une base Neon de test convient.

## Sécurité : état actuel et points à traiter avant de vrais patients

- Mots de passe hachés (bcrypt), session signée dans un cookie `HttpOnly`, accès filtrés par rôle et par médecin sur le serveur.
- Chaque médecin ne voit que ses patients ; les actions d'écriture revérifient cette appartenance.
- À faire avant le pilote : limiter les tentatives de connexion, journal d'accès aux dossiers, sauvegardes (Neon propose la restauration à un instant donné), vérification de la loi béninoise sur le numérique et de l'APDP, texte de consentement validé.

## Structure

- `app/` : pages et actions serveur (`actions.js`).
- `lib/` : base de données, authentification, règles d'alerte (`rules.js`), statut des patients (`statut.js`).
- `components/` : courbe SVG, enregistrement du service worker.
- `public/` : manifeste PWA, service worker, icônes, page hors ligne.
- `scripts/` : `init-db.js` (crée les tables), `seed.js` (démonstration).
