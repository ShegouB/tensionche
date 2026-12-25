// Schéma PostgreSQL (créé automatiquement au premier appel, voir lib/db.js)
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS utilisateur (
  id           SERIAL PRIMARY KEY,
  role         TEXT NOT NULL CHECK (role IN ('patient', 'medecin')),
  identifiant  TEXT NOT NULL UNIQUE,
  mdp_hash     TEXT NOT NULL,
  prenom       TEXT NOT NULL,
  nom          TEXT NOT NULL,
  cree_le      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS patient (
  utilisateur_id   INTEGER PRIMARY KEY REFERENCES utilisateur(id) ON DELETE CASCADE,
  medecin_id       INTEGER NOT NULL REFERENCES utilisateur(id),
  date_naissance   DATE,
  antecedents      TEXT NOT NULL DEFAULT '',
  traitements      TEXT NOT NULL DEFAULT '',
  consentement_le  TIMESTAMPTZ NOT NULL,
  seuil_sys_orange INTEGER NOT NULL DEFAULT 140,
  seuil_dia_orange INTEGER NOT NULL DEFAULT 90,
  seuil_sys_rouge  INTEGER NOT NULL DEFAULT 180,
  seuil_dia_rouge  INTEGER NOT NULL DEFAULT 110
);

CREATE TABLE IF NOT EXISTS mesure (
  id              SERIAL PRIMARY KEY,
  patient_id      INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  systole         INTEGER NOT NULL,
  diastole        INTEGER NOT NULL,
  pouls           INTEGER,
  symptomes       TEXT NOT NULL DEFAULT '',
  traitement_pris BOOLEAN NOT NULL DEFAULT FALSE,
  niveau          TEXT NOT NULL CHECK (niveau IN ('vert', 'orange', 'rouge')),
  mesure_le       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS mesure_patient_date ON mesure (patient_id, mesure_le DESC);

CREATE TABLE IF NOT EXISTS conseil (
  id          SERIAL PRIMARY KEY,
  medecin_id  INTEGER NOT NULL REFERENCES utilisateur(id),
  patient_id  INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  texte       TEXT NOT NULL,
  lu          BOOLEAN NOT NULL DEFAULT FALSE,
  cree_le     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS conseil_patient_date ON conseil (patient_id, cree_le DESC);

-- Rappels de mesure (WhatsApp / SMS) : préférences du patient
ALTER TABLE patient ADD COLUMN IF NOT EXISTS telephone   TEXT;
ALTER TABLE patient ADD COLUMN IF NOT EXISTS canal_rappel TEXT NOT NULL DEFAULT 'aucun';
ALTER TABLE patient ADD COLUMN IF NOT EXISTS heure_matin TEXT NOT NULL DEFAULT '08:00';
ALTER TABLE patient ADD COLUMN IF NOT EXISTS heure_soir  TEXT NOT NULL DEFAULT '20:00';

-- Journal des rappels envoyés (évite les doublons : un rappel et une relance par créneau et par jour)
CREATE TABLE IF NOT EXISTS rappel_envoi (
  id          SERIAL PRIMARY KEY,
  patient_id  INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  jour        TEXT NOT NULL,
  creneau     TEXT NOT NULL,
  etape       INTEGER NOT NULL,
  canal       TEXT NOT NULL,
  statut      TEXT NOT NULL DEFAULT 'en_cours',
  detail      TEXT NOT NULL DEFAULT '',
  cree_le     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (patient_id, jour, creneau, etape)
);

-- Notifications dans l'application
CREATE TABLE IF NOT EXISTS notification (
  id              SERIAL PRIMARY KEY,
  utilisateur_id  INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  type            TEXT NOT NULL,
  titre           TEXT NOT NULL,
  texte           TEXT NOT NULL DEFAULT '',
  lien            TEXT NOT NULL DEFAULT '',
  lue             BOOLEAN NOT NULL DEFAULT FALSE,
  cree_le         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notification_user_date ON notification (utilisateur_id, cree_le DESC);

-- Abonnements aux notifications push du navigateur
CREATE TABLE IF NOT EXISTS push_abonnement (
  id              SERIAL PRIMARY KEY,
  utilisateur_id  INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  endpoint        TEXT NOT NULL UNIQUE,
  p256dh          TEXT NOT NULL,
  auth            TEXT NOT NULL,
  cree_le         TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Rôle coordinateur
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'utilisateur_role_check'
             AND pg_get_constraintdef(oid) NOT LIKE '%admin%') THEN
    ALTER TABLE utilisateur DROP CONSTRAINT utilisateur_role_check;
    ALTER TABLE utilisateur ADD CONSTRAINT utilisateur_role_check CHECK (role IN ('patient', 'medecin', 'coordinateur', 'admin'));
  END IF;
END $$;

-- Profil médical
ALTER TABLE patient ADD COLUMN IF NOT EXISTS poids_kg NUMERIC(5,1);
ALTER TABLE patient ADD COLUMN IF NOT EXISTS taille_cm INTEGER;

CREATE TABLE IF NOT EXISTS bilan (
  id              SERIAL PRIMARY KEY,
  patient_id      INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  medecin_id      INTEGER NOT NULL REFERENCES utilisateur(id),
  date_bilan      DATE NOT NULL,
  creatinine      NUMERIC(6,1),
  alat            INTEGER,
  ldl             NUMERIC(4,2),
  glycemie        NUMERIC(4,2),
  note            TEXT NOT NULL DEFAULT '',
  cree_le         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bilan_patient_date ON bilan (patient_id, date_bilan DESC);

-- Sécurité : tentatives de connexion et journal d'accès
CREATE TABLE IF NOT EXISTS connexion_tentative (
  id          SERIAL PRIMARY KEY,
  identifiant TEXT NOT NULL,
  ip          TEXT NOT NULL DEFAULT '',
  reussie     BOOLEAN NOT NULL,
  cree_le     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS connexion_tentative_id ON connexion_tentative (identifiant, cree_le DESC);
CREATE INDEX IF NOT EXISTS connexion_tentative_ip ON connexion_tentative (ip, cree_le DESC);

CREATE TABLE IF NOT EXISTS journal_acces (
  id              SERIAL PRIMARY KEY,
  utilisateur_id  INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  patient_id      INTEGER REFERENCES utilisateur(id) ON DELETE CASCADE,
  action          TEXT NOT NULL,
  cree_le         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS journal_patient ON journal_acces (patient_id, cree_le DESC);
CREATE INDEX IF NOT EXISTS journal_user ON journal_acces (utilisateur_id, cree_le DESC);

-- Suivi des relances faites par le coordinateur
CREATE TABLE IF NOT EXISTS relance_suivi (
  id               SERIAL PRIMARY KEY,
  patient_id       INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  coordinateur_id  INTEGER NOT NULL REFERENCES utilisateur(id),
  note             TEXT NOT NULL DEFAULT '',
  cree_le          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS relance_patient ON relance_suivi (patient_id, cree_le DESC);

-- Désactivation de comptes (administrateur)
ALTER TABLE utilisateur ADD COLUMN IF NOT EXISTS actif BOOLEAN NOT NULL DEFAULT TRUE;

-- Changements de traitement (marqueurs sur la courbe)
CREATE TABLE IF NOT EXISTS traitement_changement (
  id          SERIAL PRIMARY KEY,
  patient_id  INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  medecin_id  INTEGER REFERENCES utilisateur(id),
  debut       DATE NOT NULL,
  description TEXT NOT NULL,
  cree_le     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS traitement_patient_date ON traitement_changement (patient_id, debut DESC);

-- Structure préparée pour les tensiomètres connectés (Bluetooth) : origine de la mesure et appareils appairés
ALTER TABLE mesure ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'manuelle';
CREATE TABLE IF NOT EXISTS appareil (
  id          SERIAL PRIMARY KEY,
  patient_id  INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  type        TEXT NOT NULL DEFAULT 'tensiometre_bras',
  marque      TEXT NOT NULL DEFAULT '',
  modele      TEXT NOT NULL DEFAULT '',
  protocole   TEXT NOT NULL DEFAULT 'ble-blood-pressure',
  identifiant TEXT NOT NULL DEFAULT '',
  ajoute_le   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS appareil_patient ON appareil (patient_id);

-- Suivi décidé par le médecin : rien (rappels, statuts, alertes) ne se déclenche avant « Démarrer le suivi ».
-- Migration unique : les patients déjà inscrits restent suivis depuis leur inscription.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'patient' AND column_name = 'suivi_debut') THEN
    ALTER TABLE patient ADD COLUMN suivi_debut TIMESTAMPTZ;
    UPDATE patient SET suivi_debut = consentement_le;
  END IF;
END $$;
ALTER TABLE patient ADD COLUMN IF NOT EXISTS suivi_fin TIMESTAMPTZ;
ALTER TABLE patient ADD COLUMN IF NOT EXISTS suivi_motif TEXT NOT NULL DEFAULT '';

-- Rappels : e-mail et canaux
ALTER TABLE utilisateur ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE patient ADD COLUMN IF NOT EXISTS rappel_push BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE patient ADD COLUMN IF NOT EXISTS rappel_email BOOLEAN NOT NULL DEFAULT true;

-- Rappel du soir par défaut à 17 h pour les nouveaux comptes (un rappel final part à 21 h pour tous)
ALTER TABLE patient ALTER COLUMN heure_soir SET DEFAULT '17:00';
`;
