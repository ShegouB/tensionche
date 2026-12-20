<div align="center">

<img src="docs/img/cover.png" alt="TensionTché — plateforme de suivi à distance des patients hypertendus" width="100%">

# TensionTché

**Suivi à distance des patients hypertendus : mesurer chez soi, alerter à temps, décider sur des données.**

*« TensionTché » signifie « ma tension » en fon.*

![Statut](https://img.shields.io/badge/statut-MVP-0a5cb8)
![Next.js](https://img.shields.io/badge/Next.js-14-0a2540)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)
![PWA](https://img.shields.io/badge/PWA-installable-5a0fc8)
![Langue](https://img.shields.io/badge/langue-fran%C3%A7ais-0a8a5a)

</div>

---

<p align="center">
<img src="public/img/logos/benin-excellence.webp" alt="Bénin Excellence" height="56">&nbsp;&nbsp;&nbsp;
<img src="public/img/logos/fondation-vallet.webp" alt="Fondation Vallet" height="56">&nbsp;&nbsp;&nbsp;
<img src="public/img/logos/africa50.webp" alt="Africa50" height="56">&nbsp;&nbsp;&nbsp;
<img src="public/img/logos/fss-cotonou.webp" alt="Faculté des Sciences de la Santé de Cotonou" height="56">
</p>

## Sommaire

1. [Contexte](#contexte)
2. [Le problème et la réponse](#le-problème-et-la-réponse)
3. [Aperçu](#aperçu)
4. [Fonctionnalités](#fonctionnalités)
5. [Règles d'alerte](#règles-dalerte)
6. [Architecture technique](#architecture-technique)
7. [Modèle de données](#modèle-de-données)
8. [Installation locale](#installation-locale)
9. [Structure du dépôt](#structure-du-dépôt)
10. [Tests](#tests)
11. [Sécurité et confidentialité](#sécurité-et-confidentialité)
12. [Feuille de route](#feuille-de-route)
13. [Contribuer](#contribuer)
14. [Équipe et remerciements](#équipe-et-remerciements)
15. [Avertissement médical](#avertissement-médical)

## Contexte

TensionTché est réalisé dans le cadre de la finalisation du programme **MedIA** (Médecine et Intelligence Artificielle), organisé par **Bénin Excellence** grâce à la **Fondation Vallet**, en collaboration avec **Africa50**, en partenariat avec la **Faculté des Sciences de la Santé de Cotonou**.

## Le problème et la réponse

L'hypertension est une maladie **silencieuse** et **de longue durée**. Le patient est vu quelques fois par an, puis laissé à lui-même : le médecin ne connaît ni la tension à domicile, ni la prise réelle du traitement, et ajuste souvent sur une mesure isolée.

| Aujourd'hui | Avec TensionTché |
|---|---|
| Consultation, ordonnance, puis silence | Consultation, puis suivi paramétré |
| Tension et observance inconnues | Mesures et prises du traitement visibles |
| Problèmes découverts tard | Alerte au médecin quand c'est nécessaire |
| Décision sur une mesure isolée | Décision sur la tendance |

**Objectifs** : informer le médecin à temps, faire mesurer régulièrement, protéger des données de santé.

## Aperçu

<table>
<tr>
<td width="62%"><img src="docs/img/medecin.png" alt="Tableau de bord du médecin"><br><sub><b>Médecin</b> : patients triés par priorité, alertes, dossier.</sub></td>
<td width="19%"><img src="docs/img/saisie.png" alt="Saisie d'une mesure"><br><sub><b>Saisie</b> en moins de deux minutes.</sub></td>
<td width="19%"><img src="docs/img/patient.png" alt="Accueil patient"><br><sub><b>Patient</b> : retour immédiat et courbe.</sub></td>
</tr>
</table>

Application **installable (PWA)**, pensée mobile d'abord : sur téléphone, une barre d'onglets en bas comme une application native ; sur ordinateur, une barre latérale.

## Fonctionnalités

Légende : ✅ disponible dans le MVP · 🟡 partiel · ⏳ prévu

### Espace patient

| Fonctionnalité | Source | État |
|---|---|---|
| Création autonome du compte, identifiants choisis par le patient | Cahier 3.1 | ✅ |
| Rattachement au médecin traitant, consentement explicite | Cahier 3.1 · Dossier | ✅ |
| Antécédents, traitements habituels | Cahier 3.2 | ✅ |
| Saisie systole, diastole, pouls, date et heure | Cahier 3.2 · Dossier | ✅ |
| Symptômes ressentis | Cahier 3.2 · Dossier | ✅ |
| Prise du traitement (« traitement pris ? ») | Dossier | ✅ |
| Refus des valeurs impossibles | Dossier (plan de tests) | ✅ |
| Retour adapté à la valeur : encouragement, refaire la mesure, consigne d'urgence | Dossier | ✅ |
| Courbes systole / diastole, historique complet (7, 30, 90 jours) | Cahier 3.3 | ✅ |
| Conseils reçus du médecin, suivi des non lus | Cahier 3.3 · 4.2 | ✅ |
| Protocole de mesure affiché au moment de la saisie | Dossier | 🟡 |
| Série de jours consécutifs | Dossier | ✅ |
| Poids, taille, IMC, bilans rénal, hépatique, lipidique | Dossier | ⏳ |
| Rappels WhatsApp / SMS, seconde relance | Cahier 5 · Dossier | ⏳ |

### Espace médecin

| Fonctionnalité | Source | État |
|---|---|---|
| Réception des mesures de ses patients | Cahier 4.1 | ✅ |
| Liste par couleur et priorité : Alerte, À relancer, À surveiller, Stable | Dossier | ✅ |
| Recherche et filtres | — | ✅ |
| Dossier patient : antécédents, historique, courbes | Cahier 4.1 | ✅ |
| Conseils personnalisés envoyés au patient | Cahier 4.2 | ✅ |
| Seuils d'alerte réglables patient par patient | Dossier | ✅ |
| Cloisonnement : chaque médecin ne voit que ses patients | Dossier | ✅ |
| Indicateurs de régularité (mesures faites, traitement pris) | Dossier | 🟡 |
| Notification au médecin à chaque nouvelle mesure | Cahier 5 | ⏳ |
| Notification au patient à chaque nouveau conseil | Cahier 5 | 🟡 |
| Voir d'autres médecins en ligne (orientation, avis) | Cahier 4.3 | ⏳ |

### Plateforme

| Fonctionnalité | Source | État |
|---|---|---|
| Application web installable (PWA), mobile et ordinateur | — | ✅ |
| Rôles Patient et Médecin | Cahier 2 | ✅ |
| Rôles Coordinateur (relances, tri des alertes) et Administrateur | Dossier | ⏳ |
| Journal d'accès aux dossiers, limitation des tentatives de connexion | Dossier | ⏳ |
| Sauvegardes régulières | Dossier | ⏳ |
| Import Bluetooth depuis un tensiomètre validé (ESP32) | Dossier, phase 4 | ⏳ |
| Analyses par IA : tendances, risque d'abandon, tri | Dossier | ⏳ |

## Règles d'alerte

Seuils **par défaut**, modifiables par le médecin pour chaque patient. À valider avec le cardiologue.

| Niveau | Condition | Réponse de la plateforme |
|---|---|---|
| 🟢 Vert | Systole < 140 et diastole < 90 | Message d'encouragement |
| 🟠 Orange | Systole ≥ 140 ou diastole ≥ 90 | Refaire la mesure après repos |
| 🔴 Rouge | Systole ≥ 180 ou diastole ≥ 110, ou symptômes | Consigne d'urgence, alerte immédiate |

Statut du patient dans la liste du médecin :

- **Alerte** : une mesure rouge dans les dernières 24 h ;
- **À relancer** : aucune mesure depuis 48 h ;
- **À surveiller** : au moins 2 mesures élevées sur 3 jours, ou dernière mesure orange ;
- **Stable** : mesures dans la cible.

## Architecture technique

<img src="docs/architecture.svg" alt="Architecture technique de TensionTché" width="100%">

Choix structurants :

- **Saisie manuelle d'abord**, avec un tensiomètre validé : le manque de suivi se règle par des rappels et des alertes, pas par un capteur. La mesure automatique viendra en phase 4.
- **Application web unique** (Next.js) : pages rendues côté serveur, actions serveur pour les écritures, peu de JavaScript côté client.
- **Règles d'alerte isolées** dans `lib/rules.js` et `lib/statut.js`, pour être relues et validées par un médecin sans lire le reste du code.
- **Accès filtrés côté serveur** à chaque lecture et écriture, jamais seulement dans l'interface.

### Flux d'une mesure

```mermaid
sequenceDiagram
    autonumber
    actor P as Patient
    participant A as Application (actions serveur)
    participant R as Règles d'alerte
    participant D as PostgreSQL
    actor M as Médecin
    P->>A: Saisit 187/112 + symptômes
    A->>A: Valide les valeurs (refus des valeurs impossibles)
    A->>R: Niveau selon les seuils du patient
    R-->>A: rouge
    A->>D: Enregistre la mesure et son niveau
    A-->>P: Consigne d'urgence immédiate
    M->>A: Ouvre sa liste de patients
    A->>D: Dernières mesures de ses patients
    A-->>M: Patient en tête, statut « Alerte »
```

## Modèle de données

```mermaid
erDiagram
    UTILISATEUR ||--o| PATIENT : "est un"
    UTILISATEUR ||--o{ PATIENT : "suit (médecin)"
    UTILISATEUR ||--o{ MESURE : "enregistre (patient)"
    UTILISATEUR ||--o{ CONSEIL : "reçoit / envoie"
    UTILISATEUR {
        int id PK
        text role "patient | medecin"
        text identifiant UK
        text mdp_hash
        text prenom
        text nom
    }
    PATIENT {
        int utilisateur_id PK
        int medecin_id FK
        date date_naissance
        text antecedents
        text traitements
        timestamptz consentement_le
        int seuils "orange et rouge, systole et diastole"
    }
    MESURE {
        int id PK
        int patient_id FK
        int systole
        int diastole
        int pouls
        text symptomes
        bool traitement_pris
        text niveau "vert | orange | rouge"
        timestamptz mesure_le
    }
    CONSEIL {
        int id PK
        int medecin_id FK
        int patient_id FK
        text texte
        bool lu
        timestamptz cree_le
    }
```

Les tables se créent automatiquement au premier appel (voir `lib/schema.js`).

## Installation locale

**Prérequis** : Node.js 18 ou plus, PostgreSQL 14 ou plus.

```bash
git clone <url-du-depot>
cd <dossier>
npm install
cp .env.example .env.local     # renseigner les variables ci-dessous
npm run dev                    # http://localhost:3000
```

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Chaîne de connexion PostgreSQL |
| `SESSION_SECRET` | Secret de signature des sessions, 32 caractères aléatoires au minimum (`openssl rand -base64 48`) |
| `DOCTOR_INVITE_CODE` | Code secret à remettre aux médecins pour créer leur compte |
| `APP_TZ` | Fuseau horaire de « la mesure du jour » (défaut `Africa/Porto-Novo`) |

**Premier médecin** : ouvrir `/register/medecin` avec le code d'invitation. Les patients s'inscrivent ensuite sur `/register` et choisissent leur médecin.

**Données de démonstration** (jamais avec de vrais patients) :

```bash
npm run seed
```

Crée `medecin.demo` et quatre patients (`patient.stable`, `patient.eleve`, `patient.alerte`, `patient.oubli`), mot de passe `Demo1234!`.

## Structure du dépôt

```
app/                 pages, layouts et actions serveur
  (app)/patient/     accueil, saisie, historique, conseils, profil
  (app)/medecin/     patients, alertes, conseils, dossier [id], profil
  login/ register/   authentification et inscriptions
components/          interface : courbes SVG, onglets, simulateur, PWA…
lib/                 base de données, authentification, règles d'alerte, statuts
public/              manifeste PWA, service worker, icônes, page hors ligne
scripts/             init-db.js (tables), seed.js (démonstration)
tests/               test de bout en bout (Python)
docs/                diagramme d'architecture et visuels
```

## Tests

Le test de bout en bout parcourt les deux rôles : inscription, connexion, saisie, calcul des niveaux, statuts, droits d'accès, tentatives d'accès croisées entre médecins.

```bash
npm run build && npm start &             # serveur sur le port 3000
npm run seed                             # base de test uniquement
pip install requests
BASE_URL=http://localhost:3000 python3 tests/e2e.py
```

La dernière ligne doit indiquer `ECHECS: aucun`.

## Sécurité et confidentialité

**En place**

- Mots de passe hachés (bcrypt), session signée dans un cookie `HttpOnly`.
- Accès filtrés par rôle et par médecin sur le serveur ; les écritures revérifient l'appartenance.
- Consentement explicite du patient à l'inscription, horodaté.
- Création de compte médecin réservée par code d'invitation.

**À traiter avant un pilote avec de vrais patients**

- Limitation des tentatives de connexion et journal d'accès aux dossiers.
- Sauvegardes régulières et test de restauration.
- Vérification de la loi béninoise sur le numérique et des exigences de l'APDP ; texte de consentement validé.
- Seuils d'alerte validés par un cardiologue.

## Feuille de route

| Phase | Contenu | État |
|---|---|---|
| 1 · Cadrage | Règles d'alerte avec le cardiologue, dictionnaire de données, maquettes, consentement | 🟡 maquettes faites, reste à valider |
| 2 · Plateforme | Interfaces patient et médecin, règles, sécurité, rappels WhatsApp / SMS | 🟡 MVP livré, rappels à faire |
| 3 · Pilote | 20 à 30 patients volontaires, 8 à 12 semaines, indicateurs | ⏳ |
| 4 · Mesure automatique | Tensiomètre validé en Bluetooth, import et contrôle de cohérence | ⏳ |
| Ensuite | IA : tendances, risque d'abandon, priorisation | ⏳ |

**Indicateurs visés pour le pilote** : au moins 80 % des mesures prévues réalisées, délai alerte → réponse inférieur à 24 h, saisie en moins de 2 minutes par un patient novice.

## Contribuer

Les contributions sont bienvenues. Le guide complet est dans [CONTRIBUTING.md](CONTRIBUTING.md). En résumé :

1. Ouvrir une *issue* pour décrire le besoin ou le problème.
2. Créer une branche : `feature/…`, `fix/…` ou `docs/…`.
3. Respecter les principes ci-dessous, lancer le test de bout en bout.
4. Ouvrir une *pull request* qui décrit le changement et sa vérification.

**Principes du projet**

- Toute modification des règles d'alerte (`lib/rules.js`, `lib/statut.js`) est relue par un professionnel de santé.
- Aucune donnée réelle de patient dans le code, les tests, les captures ou les issues.
- Tout accès aux données se filtre côté serveur.
- Interface en français, simple, utilisable par un patient novice sur téléphone.

## Équipe et remerciements

| Membre | Rôle |
|---|---|
| Dr Harold K. Didagbe | Médecin |
| Mme Stella M. Aguemon | Développement |
| M. Gildas Ahouandjinou | Développement |
| M. Boris Djagou | Design UX / UI |

Projet réalisé dans le cadre du programme **MedIA**. Merci à **Bénin Excellence**, à la **Fondation Vallet**, à **Africa50** et à la **Faculté des Sciences de la Santé de Cotonou** pour l'accompagnement du programme.

## Avertissement médical

TensionTché est un outil de **suivi et d'aide à la décision**. Il ne pose pas de diagnostic et ne remplace ni une consultation ni un avis médical. En cas de symptômes (maux de tête violents, vertiges, douleur dans la poitrine, vision trouble), contacter immédiatement les urgences. Le prototype de tensiomètre décrit dans le dossier est à usage pédagogique uniquement.
