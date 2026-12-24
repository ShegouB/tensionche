import { query } from "./db.js";

// Trace un accès à un dossier ou une action sensible. Ne bloque jamais l'action elle-même.
export async function tracer(utilisateurId, action, patientId = null) {
  try {
    if (action === "consultation" || action === "coordination") {
      const d = await query(
        "SELECT 1 FROM journal_acces WHERE utilisateur_id = $1 AND action = $2 AND patient_id IS NOT DISTINCT FROM $3 AND cree_le > now() - interval '10 minutes' LIMIT 1",
        [utilisateurId, action, patientId]
      );
      if (d.rows.length) return;
    }
    await query("INSERT INTO journal_acces (utilisateur_id, patient_id, action) VALUES ($1, $2, $3)", [utilisateurId, patientId, action]);
  } catch (e) {
    console.error("journal:", e.message);
  }
}

export const LIBELLE_ACTION = {
  consultation: "a consulté le dossier",
  conseil: "a envoyé un conseil",
  seuils: "a modifié les seuils d'alerte",
  bilan: "a ajouté un bilan",
  traitement: "a enregistré un changement de traitement",
  suivi: "a démarré ou arrêté le suivi",
  relance: "a enregistré une relance",
  compte_active: "a réactivé le compte",
  compte_desactive: "a désactivé le compte",
  medecin_change: "a changé le médecin référent de",
  coordination: "a consulté la liste de coordination",
};
