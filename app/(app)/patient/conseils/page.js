import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { dateRelative } from "@/lib/dates.js";

export const metadata = { title: "Conseils de mon médecin" };
export const dynamic = "force-dynamic";

export default async function Conseils() {
  const user = await requireRole("patient");
  const r = await query(
    `SELECT c.*, u.prenom, u.nom FROM conseil c JOIN utilisateur u ON u.id = c.medecin_id
     WHERE c.patient_id = $1 ORDER BY c.cree_le DESC LIMIT 50`,
    [user.id]
  );
  const conseils = r.rows;
  // Les conseils affichés sont considérés comme lus ; la pastille du menu sera à jour à la prochaine page.
  if (conseils.some((c) => !c.lu)) {
    await query("UPDATE conseil SET lu = TRUE WHERE patient_id = $1 AND NOT lu", [user.id]);
  }
  return (
    <>
      <div className="entete-page"><div className="texte"><h1>Conseils de mon médecin</h1></div></div>
      {conseils.length === 0 ? (
        <p className="carte vide">Aucun conseil pour le moment. Votre médecin vous écrira ici après avoir consulté vos mesures.</p>
      ) : (
        conseils.map((c) => (
          <div className="conseil" key={c.id}>
            <div className="tete">
              <b>Dr {c.prenom} {c.nom}</b>
              {!c.lu && <span className="badge badge-nouveau">Nouveau</span>}
            </div>
            <p>{c.texte}</p>
            <small>{dateRelative(c.cree_le)}</small>
          </div>
        ))
      )}
    </>
  );
}
