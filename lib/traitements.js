import { query } from "./db.js";

// Changements de traitement d'un patient, du plus ancien au plus récent (pour les marqueurs de la courbe).
export async function listerChangements(patientId) {
  const r = await query(
    "SELECT id, to_char(debut, 'YYYY-MM-DD') AS jour, description FROM traitement_changement WHERE patient_id = $1 ORDER BY debut ASC, id ASC",
    [patientId]
  );
  return r.rows;
}
