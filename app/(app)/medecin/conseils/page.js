import Link from "next/link";
import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { dateRelative } from "@/lib/dates.js";

export const metadata = { title: "Conseils envoyés" };
export const dynamic = "force-dynamic";

export default async function ConseilsEnvoyes() {
  const user = await requireRole("medecin");
  const r = await query(
    `SELECT c.*, u.prenom, u.nom FROM conseil c JOIN utilisateur u ON u.id = c.patient_id
     WHERE c.medecin_id = $1 ORDER BY c.cree_le DESC LIMIT 50`,
    [user.id]
  );
  return (
    <>
      <div className="entete-page"><div className="texte"><h1>Conseils envoyés</h1></div></div>
      {r.rows.length === 0 ? (
        <p className="carte vide">Vous n'avez pas encore envoyé de conseil. Ouvrez le dossier d'un patient pour lui écrire.</p>
      ) : (
        r.rows.map((c) => (
          <div className="conseil" key={c.id}>
            <div className="tete">
              <Link href={`/medecin/${c.patient_id}`}><b>{c.prenom} {c.nom}</b></Link>
              <span className={`badge ${c.lu ? "badge-vert" : "badge-relance"}`}>{c.lu ? "Lu" : "Pas encore lu"}</span>
            </div>
            <p>{c.texte}</p>
            <small>{dateRelative(c.cree_le)}</small>
          </div>
        ))
      )}
    </>
  );
}
