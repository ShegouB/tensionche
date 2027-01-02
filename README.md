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
| Courbes systole / diastole, historique complet (7, 30, 90 jours, 1 an) | Cahier 3.3 · Retours Dr Didagbe | ✅ |
| Marqueurs de changement de traitement sur la courbe (clic : traitement en cours à cette date) | Retours Dr Didagbe | ✅ |
| Liste de symptômes en termes médicaux, avec la formulation courante entre parenthèses | Retours Dr Didagbe | ✅ (liste à valider par des médecins) |
| Blocage de l'envoi si diastole ≥ systole | Retours Dr Didagbe | ✅ |
| Module « Vérifier ma tension » sans compte, utilisable hors ligne (dépistage, ESC 2024), suivi sur 3 jours | Retours Dr Didagbe | ✅ |
| Conditions de mesure illustrées, définition de l'hypertension | Retours Dr Didagbe | ✅ (visuels originaux, à valider) |
| Tensiomètre connecté (Bluetooth) | Retours Dr Didagbe | 🟡 structure prête, voir `docs/BLUETOOTH.md` |
| Conseils reçus du médecin, suivi des non lus | Cahier 3.3 · 4.2 | ✅ |
| Protocole de mesure affiché au moment de la saisie | Dossier | 🟡 |
| Série de jours consécutifs | Dossier | ✅ |
| Poids, taille, IMC (saisis par le patient) ; bilans rénal, hépatique, lipidique et glycémie (saisis par le médecin) | Dossier | ✅ |
| Rappels « façon Duolingo » : jusqu'à 4 par jour tant que la mesure n'est pas faite, avec la série en jeu ; « vous avez raté votre mesure d'hier » ; séries avec et sans mesure ; push, e-mail, WhatsApp ou SMS au choix | Cahier 5 · Dossier · Retours | ✅ (envois réels à éprouver) |
| Compte en attente tant que le médecin n'a pas démarré le suivi | Retours | ✅ |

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
| Notification au médecin à chaque nouvelle mesure (alerte si niveau rouge), et si un patient ne mesure plus depuis 72 h | Cahier 5 | ✅ |
| Notification au patient à chaque nouveau conseil (dans l'application et en push) | Cahier 5 | ✅ |
| Voir d'autres médecins en ligne (orientation, avis) | Cahier 4.3 | ⏳ |

### Plateforme

| Fonctionnalité | Source | État |
|---|---|---|
| Application web installable (PWA), mobile et ordinateur | — | ✅ |
| Rôles Patient et Médecin | Cahier 2 | ✅ |
| Rôle Coordinateur : liste de tous les patients à relancer, appel direct, suivi des relances, sans accès aux données cliniques détaillées | Dossier | ✅ |
| Modification du profil par chaque utilisateur : nom, mot de passe, et pour le patient date de naissance, antécédents, traitements, poids et taille | Dossier | ✅ |
| Rôle Administrateur : indicateurs de fonctionnement, désactivation et réactivation de comptes, changement du médecin référent, sans accès aux données de santé | Dossier | ✅ |
| Journal d'accès aux dossiers (visible par le patient et par le médecin), limitation des tentatives de connexion (5 échecs en 15 min) | Dossier | ✅ |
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

### Module « Vérifier ma tension » (dépistage, ESC 2024)

Page publique `/verifier`, sans compte, au même style « aurore et verre » que la connexion (formulaire à gauche et résultat à droite sur grand écran). Elle est accessible depuis le menu du site (bouton « Vérifier ma tension »), le premier écran du site, la section « Essayer » et, sur téléphone, la barre en bas de l'accueil. Le calcul se fait dans le navigateur, la page reste utilisable hors ligne après une première visite. La **catégorie la plus grave** s'applique si la systolique et la diastolique n'ont pas la même.

| Catégorie | Au cabinet | À domicile | Message |
|---|---|---|---|
| Urgence | Sys ≥ 180 ou Dia ≥ 120 | Sys ≥ 180 ou Dia ≥ 120 | Consultez en urgence immédiatement. |
| Hypertension suspectée | Sys ≥ 140 ou Dia ≥ 90 | Sys ≥ 135 ou Dia ≥ 85 | Suivi sur 3 jours et consultation. |
| Tension élevée | 120–139 ou 70–89 | 120–134 ou 70–84 | Hygiène de vie et surveillance. |
| Non élevée | < 120 et < 70 | < 120 et < 70 | Tension normale, contrôle régulier. |

Un signe d'alerte coché déclenche directement l'urgence. Ces seuils viennent du document de retours du Dr Harold Didagbe et restent à valider. Ils sont distincts des seuils d'alerte personnalisés du suivi des patients ci-dessus.

Statut du patient dans la liste du médecin (pour un patient dont le suivi est démarré) :

- **Alerte** : une mesure rouge dans les dernières 24 h ;
- **En attente de suivi** : le médecin n'a pas encore démarré le suivi (aucun rappel, aucune alerte) ; **Suivi arrêté** : le médecin y a mis fin ;
- **À relancer** : aucune mesure depuis 48 h (à compter de la dernière mesure, ou du début du suivi) ;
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
| `COORDINATOR_INVITE_CODE` | Code d'invitation des coordinateurs (à défaut, `DOCTOR_INVITE_CODE`) ; inscription sur `/register/coordinateur` |
| `CRON_SECRET` | Clé du planificateur qui appelle `/api/rappels` (16 caractères minimum). Sans elle, l'endpoint reste fermé |
| `APP_URL` | Adresse publique ajoutée aux messages de rappel |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_SMS_FROM`, `TWILIO_WHATSAPP_FROM` | Envoi réel des rappels. Sans eux, les rappels sont seulement journalisés (mode simulé) |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Notifications push (clés générées par `npm run vapid`) |

**Premier médecin** : ouvrir `/register/medecin` avec le code d'invitation. Les patients s'inscrivent ensuite sur `/register` et choisissent leur médecin.

**Administrateur** : le compte se crée uniquement en ligne de commande, jamais depuis le site :

```bash
npm run admin -- <identifiant> <mot de passe de 12 caractères minimum> "Prénom" "Nom"
```

**Données de démonstration** (jamais avec de vrais patients) :

```bash
npm run seed
```

Crée `medecin.demo` et quatre patients (`patient.stable`, `patient.eleve`, `patient.alerte`, `patient.oubli`), mot de passe `Demo1234!`.

## Rappels et notifications

**Suivi décidé par le médecin.** À l'inscription, un patient est « en attente de suivi » : il peut déjà saisir des mesures, mais il ne reçoit aucun rappel, n'apparaît pas « à relancer » et ne déclenche aucune alerte d'oubli. Le médecin le voit dans la section « À mettre en suivi » de sa liste et clique sur **Démarrer le suivi**. C'est à cette date que rappels, série, statuts et alertes commencent. **Arrêter le suivi** (avec un motif facultatif) coupe les rappels et les alertes tout en gardant l'historique ; **Reprendre le suivi** est possible à tout moment. Le patient est prévenu dans les deux cas. Les patients déjà inscrits avant cette évolution restent suivis depuis leur inscription.

**Rappels de mesure.** Pendant le suivi, quatre rappels au maximum par jour, tant qu'aucune mesure n'a été saisie ce jour-là : (1) à l'heure du matin choisie par le patient (8 h par défaut) ; (2) 3 heures plus tard, « ne perdez pas votre série » ; (3) à l'heure du soir choisie (17 h par défaut pour les nouveaux comptes), « il reste quelques heures » ; (4) à 21 h, 3 heures avant la fin de la journée, « dernière chance ». Si la veille s'est terminée sans mesure, le premier message du jour devient « Vous avez raté votre mesure d'hier » (avec le nombre de jours sans mesure). Dès qu'une mesure est saisie, les rappels du jour s'arrêtent. L'accueil du patient et le dossier du médecin affichent la série de jours avec mesure (vert) ou, dès un jour manqué, la série de jours sans mesure (rouge). Si le planificateur a pris du retard, seul le rappel le plus récent est envoyé. Canaux, au choix du patient dans son profil : notification push (si activée sur l'appareil), e-mail, et WhatsApp ou SMS avec consentement. Les messages ne contiennent aucune valeur de santé. Chaque envoi est journalisé (table `rappel_envoi`).

**E-mail.** Les e-mails passent par [Resend](https://resend.com) : créez un compte, vérifiez un domaine d'envoi, puis renseignez `RESEND_API_KEY` et `MAIL_FROM` (par exemple `TensionTché <rappels@votre-domaine.org>`). Sans configuration, l'envoi est seulement simulé. L'adresse e-mail est facultative à l'inscription et modifiable dans « Mes informations ».

**Planificateur.** L'application ne planifie rien elle-même : un service externe (cron système, GitHub Actions, service de tâches planifiées de l'hébergeur) doit appeler toutes les 10 à 15 minutes :

```bash
curl -X POST https://<votre-domaine>/api/rappels -H "Authorization: Bearer $CRON_SECRET"
```

La réponse indique le nombre de rappels envoyés, simulés et en échec, et le nombre d'alertes d'oubli créées pour les médecins.

**Sans planificateur, aucun rappel ne part**, quel que soit le canal. Procédure avec un service gratuit comme [cron-job.org](https://cron-job.org) : créez un compte, puis une tâche (« Create cronjob ») avec l'adresse `https://<votre-domaine>/api/rappels`, une exécution **toutes les 10 minutes**, la méthode **POST** (onglet « Advanced ») et l'en-tête `Authorization: Bearer <votre CRON_SECRET>`. Vérifiez dans l'historique de la tâche que la réponse est un code 200. (Les tâches planifiées de l'offre gratuite de certains hébergeurs ne tournent qu'une fois par jour : ce n'est pas suffisant.)

**Pourquoi un patient ne reçoit pas de notification push** : le suivi doit être démarré par le médecin, le planificateur doit tourner, les clés `VAPID_*` doivent être définies sur le serveur, et le patient doit avoir autorisé les notifications. Il n'y a pas de bouton Activer/Désactiver : à chaque ouverture, l'application vérifie l'autorisation du navigateur. Si elle est accordée, l'appareil est relié au compte connecté ; si elle n'a jamais été demandée, un bandeau « Autoriser » ouvre la demande du système ; si elle est refusée, un message explique comment la réactiver dans les réglages du site. La case « Recevoir les rappels par notification » du profil permet de couper les rappels push sans toucher aux réglages du navigateur. Sur iPhone, l'application doit d'abord être ajoutée à l'écran d'accueil.

**Notifications.** Le médecin est notifié à chaque nouvelle mesure (type alerte si le niveau est rouge) et lorsqu'un patient n'a rien saisi depuis 72 h ; le patient l'est à chaque nouveau conseil. Elles apparaissent dans la page `/notifications` (cloche sur mobile) et, si les clés VAPID sont configurées et que l'utilisateur les active dans son profil, en notification push.

## Structure du dépôt

```
app/                 pages, layouts et actions serveur
  (app)/patient/     accueil, saisie, historique, conseils, profil
  (app)/medecin/     patients, alertes, conseils, dossier [id], profil
  login/ register/   authentification et inscriptions
app/api/rappels/    point d'entrée du planificateur
components/          interface : courbes SVG, onglets, simulateur, PWA…
lib/                 base de données, authentification, règles d'alerte, statuts,
                     rappels, messagerie (Twilio), notifications
components/AccueilMobile.js   accueil téléphone : 3 diapos qui défilent sur une photo floutée
public/              manifeste PWA, service worker, icônes, page hors ligne
scripts/             init-db.js (tables), seed.js (démonstration), vapid.js (clés push)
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

Un test (`tests/feat7.py`) couvre le démarrage et l'arrêt du suivi et les rappels à trois niveaux (demande `RAPPELS_SIMULATION_HEURE=1`). Un test (`tests/feat6.py`) couvre le module « Vérifier ma tension » (catégories, hors ligne, suivi sur 3 jours), la liste de symptômes, le blocage diastole ≥ systole, l'historique 1 an et les marqueurs de traitement. Un test (`tests/feat5.py`) couvre l'inscription patient en trois étapes. Un test (`tests/feat4.py`) couvre la modification du profil, et `tests/debord.py` vérifie l'absence de débordement horizontal à 390 px. Un test (`tests/feat3.py`) couvre le rôle administrateur. Un test dédié (`tests/feat2.py`) couvre le profil médical, le rôle coordinateur, la limitation des tentatives et le journal d'accès (il demande `DOCTOR_INVITE_CODE` dans son environnement). Un autre (`tests/feat.py`) couvre les rappels et les notifications : formulaire et validations, envoi simulé avec relance sans doublon, notification d'alerte au médecin. Il demande `CRON_SECRET=secret-de-test-0123456789` et `RAPPELS_SIMULATION_HEURE=1` dans l'environnement du serveur de test, et ne doit jamais tourner sur une base réelle.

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
| 2 · Plateforme | Interfaces patient et médecin, règles, sécurité, rappels WhatsApp / SMS, notifications | 🟡 MVP livré, rappels et notifications codés, à éprouver avec un vrai fournisseur |
| 3 · Pilote | 20 à 30 patients volontaires, 8 à 12 semaines, indicateurs | ⏳ |
| 4 · Mesure automatique | Tensiomètre validé en Bluetooth, import et contrôle de cohérence | 🟡 structure prête (`docs/BLUETOOTH.md`), appareil à choisir |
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

## Écrans connectés (design « Aurore »)

L'application connectée reprend le style du site public : en-tête en dégradé aurore, cartes blanches sur fond bleu très clair, menu latéral bleu sur ordinateur, barre du bas flottante sur téléphone. Les styles sont à la fin de `app/globals.css` (section « direction Aurore »). L'accueil patient et l'historique sont en deux colonnes sur ordinateur (classes `acc-grille`, `acc-col`). L'historique affiche aussi le dernier conseil du médecin.

## Notifications hors ligne

Quand l'appareil est hors ligne à l'heure d'envoi, le service de notification (Google, Apple) garde le message et le remet à la reconnexion, pendant 6 heures pour un rappel de mesure et 24 heures pour les autres notifications (`lib/notifier.js`). Si plusieurs rappels s'accumulent, seul le dernier est remis. Au-delà de cette durée, la notification reste visible dans l'application. Enregistrer une mesure demande toujours une connexion.
