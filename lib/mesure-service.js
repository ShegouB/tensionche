import { query } from "./db.js";
import { niveauMesure } from "./rules.js";
import { notifier } from "./notifier.js";

// Point d'entrée unique pour enregistrer une mesure, quelle que soit son origine :
// source = "manuelle" (saisie par le patient) ou "bluetooth" (tensiomètre connecté, voir lib/bluetooth.js).
// Retourne le niveau (vert, orange, rouge), ou null si le profil patient est introuvable.
export async function enregistrerMesure({ utilisateur, systole, diastole, pouls = null, symptomes = "", traitementPris = false, source = "manuelle" }) {
  const p = await query("SELECT * FROM patient WHERE utilisateur_id = $1", [utilisateur.id]);
  if (!p.rows.length) return null;
  const niveau = niveauMesure({ systole, diastole, symptomes }, p.rows[0]);
  await query(
    `INSERT INTO mesure (patient_id, systole, diastole, pouls, symptomes, traitement_pris, niveau, source)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [utilisateur.id, systole, diastole, pouls, symptomes, traitementPris, niveau, source]
  );
  const med = p.rows[0].medecin_id;
  const nomPatient = `${utilisateur.prenom} ${utilisateur.nom}`;
  if (niveau === "rouge") {
    await notifier(med, { type: "alerte", titre: `Alerte : ${nomPatient}`, texte: `Mesure ${systole}/${diastole} mmHg${symptomes ? ", symptômes signalés" : ""}.`, lien: `/medecin/${utilisateur.id}` });
  } else {
    await notifier(med, { type: "mesure", titre: `Nouvelle mesure : ${nomPatient}`, texte: `${systole}/${diastole} mmHg${niveau === "orange" ? " (un peu élevée)" : ""}.`, lien: `/medecin/${utilisateur.id}` });
  }
  return niveau;
}
