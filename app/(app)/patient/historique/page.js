import Link from "next/link";
import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { dateRelative } from "@/lib/dates.js";
import { LIBELLE_NIVEAU } from "@/lib/rules.js";
import { lirePeriode } from "@/lib/periode.js";
import Periode from "@/components/Periode.js";
import Courbe from "@/components/Courbe.js";
import { listerChangements } from "@/lib/traitements.js";

export const metadata = { title: "Mon historique" };
export const dynamic = "force-dynamic";

export default async function Historique({ searchParams }) {
  const user = await requireRole("patient");
  const p = lirePeriode(searchParams, 30);
  const r = await query(
    "SELECT * FROM mesure WHERE patient_id = $1 AND mesure_le > now() - ($2 || ' days')::interval ORDER BY mesure_le DESC LIMIT 1500",
    [user.id, String(p)]
  );
  const mesures = r.rows;
  const changements = await listerChangements(user.id);
  const seuils = (await query("SELECT seuil_sys_orange, seuil_dia_orange, seuil_sys_rouge, seuil_dia_rouge FROM patient WHERE utilisateur_id = $1", [user.id])).rows[0];
  const dernierConseil = (await query(
    `SELECT c.texte, c.cree_le, u.prenom, u.nom FROM conseil c JOIN utilisateur u ON u.id = c.medecin_id WHERE c.patient_id = $1 ORDER BY c.cree_le DESC LIMIT 1`, [user.id])).rows[0];
  const n = mesures.length;
  const moy = (k) => Math.round(mesures.reduce((s, m) => s + m[k], 0) / n);
  const cible = n ? Math.round((mesures.filter((m) => m.niveau === "vert").length / n) * 100) : 0;

  return (
    <>
      <div className="entete-page">
        <div className="texte"><h1>Mon historique</h1></div>
        <Periode base="/patient/historique" courante={p} />
      </div>
      <div className="acc-grille his-grille">
      <div className="acc-col acc-g">
      <div className="stats-2">
        <div className="chiffre"><span>Moyenne</span><b>{n ? `${moy("systole")}/${moy("diastole")}` : "—"}</b></div>
        <div className="chiffre"><span>Dans la cible</span><b style={{ color: "var(--vert)" }}>{n ? `${cible} %` : "—"}</b></div>
      </div>
      {n > 0 && (
        <section className="carte" style={{ marginBottom: 14 }}>
          <Courbe mesures={[...mesures].reverse()} seuils={seuils} marqueurs={changements} />
        </section>
      )}
      </div>
      <div className="acc-col acc-d">
      {dernierConseil && (
        <div className="conseil">
          <div className="tete"><b>Dr {dernierConseil.prenom} {dernierConseil.nom}</b></div>
          <p>{dernierConseil.texte}</p>
          <small>{dateRelative(dernierConseil.cree_le)} · <Link href="/patient/conseils" className="lien-voir">Voir tous les conseils</Link></small>
        </div>
      )}
      {n === 0 ? (
        <p className="vide carte">Aucune mesure sur cette période.</p>
      ) : (
        <div className="liste">
          {mesures.slice(0, 300).map((m) => (
            <div className="ligne" key={m.id}>
              <div>
                <div className="gros">{m.systole}/{m.diastole}</div>
                <div className="petit">
                  {dateRelative(m.mesure_le)}{m.pouls ? ` · pouls ${m.pouls}` : ""} · {m.traitement_pris ? "traitement pris" : "traitement non noté"}
                  {m.symptomes ? ` · ${m.symptomes}` : ""}
                </div>
              </div>
              <span className={`badge badge-${m.niveau}`}>{LIBELLE_NIVEAU[m.niveau]}</span>
            </div>
          ))}
        </div>
      )}
      </div>
      </div>
    </>
  );
}
