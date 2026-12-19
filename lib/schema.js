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
`;
