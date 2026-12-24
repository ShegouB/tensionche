// Données de démonstration. À lancer en local ou sur une base de test, jamais avec de vrais patients.
import "./env.js";
import bcrypt from "bcryptjs";
import { ensureSchema, pool } from "../lib/db.js";
import { niveauMesure, SEUILS_DEFAUT } from "../lib/rules.js";

const MDP = "Demo1234!";
await ensureSchema();
const db = pool();

const deja = await db.query("SELECT 1 FROM utilisateur WHERE identifiant = 'medecin.demo'");
if (deja.rowCount) {
  console.log("Les données de démonstration existent déjà.");
  await db.end();
  process.exit(0);
}

const hash = await bcrypt.hash(MDP, 10);
const creer = async (role, identifiant, prenom, nom) =>
  (
    await db.query(
      "INSERT INTO utilisateur (role, identifiant, mdp_hash, prenom, nom) VALUES ($1,$2,$3,$4,$5) RETURNING id",
      [role, identifiant, hash, prenom, nom]
    )
  ).rows[0].id;

const medecin = await creer("medecin", "medecin.demo", "Awa", "Démo");

// Petit générateur pseudo-aléatoire reproductible
let graine = 42;
const alea = () => ((graine = (graine * 1664525 + 1013904223) % 4294967296) / 4294967296);
const entre = (a, b) => Math.round(a + alea() * (b - a));

// jours : nombre de jours d'historique ; profil : fonction (jour restant) -> [sys, dia] ; arret : jours sans mesure récents
const patients = [
  { id: "patient.stable", prenom: "Koffi", nom: "Stable", profil: () => [entre(118, 132), entre(74, 84)], arret: 0 },
  { id: "patient.eleve", prenom: "Mariam", nom: "Surveillée", profil: (j) => (j < 4 ? [entre(142, 156), entre(90, 98)] : [entre(128, 138), entre(80, 88)]), arret: 0 },
  { id: "patient.alerte", prenom: "Pierre", nom: "Alerte", profil: (j) => (j === 0 ? [186, 112] : [entre(136, 150), entre(86, 96)]), arret: 0 },
  { id: "patient.oubli", prenom: "Fatou", nom: "Oublieuse", profil: () => [entre(120, 134), entre(76, 86)], arret: 4 },
];

for (const p of patients) {
  const uid = await creer("patient", p.id, p.prenom, p.nom);
  await db.query(
    `INSERT INTO patient (utilisateur_id, medecin_id, antecedents, traitements, consentement_le, suivi_debut)
     VALUES ($1, $2, 'Hypertension artérielle connue (données de démonstration)', 'Traitement antihypertenseur (démonstration)', now(), now() - interval '15 days')`,
    [uid, medecin]
  );
  for (let j = 13; j >= p.arret; j--) {
    for (const heure of [7, 19]) {
      if (j === 0 && heure === 19) continue; // pas de mesure du soir "dans le futur"
      const [systole, diastole] = p.profil(j);
      const quand = new Date();
      quand.setUTCDate(quand.getUTCDate() - j);
      quand.setUTCHours(heure - 1, entre(0, 40), 0, 0); // heure locale UTC+1
      // la mesure du matin est parfois dans le futur (seed lancé de nuit) : on la place deux heures avant maintenant
      if (quand > new Date() && j === 0) quand.setTime(Date.now() - 2 * 3600 * 1000);
      if (quand > new Date()) continue;
      const niveau = niveauMesure({ systole, diastole, symptomes: "" }, SEUILS_DEFAUT);
      await db.query(
        `INSERT INTO mesure (patient_id, systole, diastole, pouls, traitement_pris, niveau, mesure_le)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [uid, systole, diastole, entre(62, 84), alea() > 0.1, niveau, quand]
      );
    }
  }
}

await db.query(
  "INSERT INTO conseil (medecin_id, patient_id, texte, lu) SELECT $1, utilisateur_id, 'Continuez à mesurer matin et soir, et notez bien la prise de votre traitement.', FALSE FROM patient WHERE medecin_id = $1 AND utilisateur_id IN (SELECT id FROM utilisateur WHERE identifiant = 'patient.eleve')",
  [medecin]
);

console.log("Données de démonstration créées.");
console.log(`Médecin : medecin.demo / ${MDP}`);
console.log(`Patients : patient.stable, patient.eleve, patient.alerte, patient.oubli / ${MDP}`);
await db.end();
