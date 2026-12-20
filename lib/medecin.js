import { query } from "@/lib/db.js";
import { statutPatient, ORDRE_STATUT } from "@/lib/statut.js";

// Liste des patients d'un médecin avec leur statut, triés par urgence.
export async function listerPatients(medecinId) {
  const pr = await query(
    `SELECT u.id, u.prenom, u.nom FROM patient p JOIN utilisateur u ON u.id = p.utilisateur_id
     WHERE p.medecin_id = $1 ORDER BY u.nom, u.prenom`,
    [medecinId]
  );
  const ids = pr.rows.map((p) => p.id);
  let recentes = [], dernieres = [], sept = [];
  if (ids.length) {
    const [a, b, c] = await Promise.all([
      query(
        `SELECT * FROM mesure WHERE patient_id = ANY($1) AND mesure_le > now() - interval '14 days'
         ORDER BY mesure_le DESC`,
        [ids]
      ),
      query(
        `SELECT DISTINCT ON (patient_id) * FROM mesure WHERE patient_id = ANY($1)
         ORDER BY patient_id, mesure_le DESC`,
        [ids]
      ),
      query(
        `SELECT patient_id, count(*)::int AS n, count(*) FILTER (WHERE traitement_pris)::int AS pris
         FROM mesure WHERE patient_id = ANY($1) AND mesure_le > now() - interval '7 days' GROUP BY patient_id`,
        [ids]
      ),
    ]);
    recentes = a.rows;
    dernieres = b.rows;
    sept = c.rows;
  }
  return pr.rows
    .map((p) => ({
      ...p,
      statut: statutPatient(recentes.filter((m) => m.patient_id === p.id)),
      derniere: dernieres.find((m) => m.patient_id === p.id),
      sept: sept.find((s) => s.patient_id === p.id) ?? { n: 0, pris: 0 },
    }))
    .sort((a, b) => ORDRE_STATUT[a.statut.code] - ORDRE_STATUT[b.statut.code] || a.nom.localeCompare(b.nom));
}
