import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { dateHeure, dateIso } from "@/lib/dates.js";
import { LIBELLE_NIVEAU } from "@/lib/rules.js";
import { statutPatient, LIBELLE_STATUT } from "@/lib/statut.js";
import Courbe from "@/components/Courbe.js";
import Messages from "@/components/Messages.js";
import { envoyerConseil, modifierSeuils } from "../../actions.js";

export const dynamic = "force-dynamic";

export default async function DossierPatient({ params, searchParams }) {
  const user = await requireRole("medecin");
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();

  const pr = await query(
    `SELECT u.prenom, u.nom, p.antecedents, p.traitements, to_char(p.date_naissance, 'YYYY-MM-DD') AS naissance,
            p.seuil_sys_orange, p.seuil_dia_orange, p.seuil_sys_rouge, p.seuil_dia_rouge
     FROM patient p JOIN utilisateur u ON u.id = p.utilisateur_id
     WHERE p.utilisateur_id = $1 AND p.medecin_id = $2`,
    [id, user.id]
  );
  if (!pr.rows.length) notFound();
  const p = pr.rows[0];

  const [mr, cr] = await Promise.all([
    query("SELECT * FROM mesure WHERE patient_id = $1 ORDER BY mesure_le DESC LIMIT 30", [id]),
    query("SELECT * FROM conseil WHERE patient_id = $1 ORDER BY cree_le DESC LIMIT 5", [id]),
  ]);
  const mesures = mr.rows;
  const statut = statutPatient(mesures.filter((m) => Date.now() - new Date(m.mesure_le).getTime() <= 14 * 86400000));

  return (
    <>
      <p style={{ margin: "0 0 8px" }}><Link href="/medecin">← Mes patients</Link></p>
      <h1>
        {p.prenom} {p.nom} <span className={`badge badge-${statut.code}`}>{LIBELLE_STATUT[statut.code]}</span>
      </h1>
      <p className="aide" style={{ marginTop: 0 }}>{statut.raison}</p>
      <Messages searchParams={searchParams} />

      <section className="carte">
        <h2>Évolution de la tension</h2>
        <Courbe mesures={[...mesures].reverse()} seuils={p} />
      </section>

      <div className="grille-2">
        <section className="carte">
          <h2>Envoyer un conseil</h2>
          <form action={envoyerConseil}>
            <input type="hidden" name="patient_id" value={id} />
            <label htmlFor="texte">Votre conseil au patient</label>
            <textarea id="texte" name="texte" maxLength={1000} required />
            <button className="btn btn-bloc" type="submit">Envoyer</button>
          </form>
          {cr.rows.length > 0 && (
            <>
              <h3 style={{ marginTop: 16 }}>Derniers conseils envoyés</h3>
              {cr.rows.map((c) => (
                <div className="conseil" key={c.id}>
                  <small>{dateHeure(c.cree_le)} — {c.lu ? "lu" : "pas encore lu"}</small>
                  <div style={{ whiteSpace: "pre-wrap" }}>{c.texte}</div>
                </div>
              ))}
            </>
          )}
        </section>

        <section className="carte">
          <h2>Seuils d'alerte</h2>
          <p className="aide" style={{ marginTop: 0 }}>
            Valeurs par défaut à valider avec le cardiologue. « Un peu élevée » : orange. « Très élevée » : rouge.
          </p>
          <form action={modifierSeuils}>
            <input type="hidden" name="patient_id" value={id} />
            <div className="ligne-champs" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div>
                <label htmlFor="seuil_sys_orange">Systole orange à partir de</label>
                <input id="seuil_sys_orange" name="seuil_sys_orange" type="number" inputMode="numeric" defaultValue={p.seuil_sys_orange} required />
              </div>
              <div>
                <label htmlFor="seuil_dia_orange">Diastole orange à partir de</label>
                <input id="seuil_dia_orange" name="seuil_dia_orange" type="number" inputMode="numeric" defaultValue={p.seuil_dia_orange} required />
              </div>
              <div>
                <label htmlFor="seuil_sys_rouge">Systole rouge à partir de</label>
                <input id="seuil_sys_rouge" name="seuil_sys_rouge" type="number" inputMode="numeric" defaultValue={p.seuil_sys_rouge} required />
              </div>
              <div>
                <label htmlFor="seuil_dia_rouge">Diastole rouge à partir de</label>
                <input id="seuil_dia_rouge" name="seuil_dia_rouge" type="number" inputMode="numeric" defaultValue={p.seuil_dia_rouge} required />
              </div>
            </div>
            <button className="btn btn-bloc" type="submit">Enregistrer les seuils</button>
          </form>
        </section>
      </div>

      <section className="carte">
        <h2>Dossier</h2>
        <p style={{ margin: "0 0 8px" }}>
          <b>Date de naissance :</b> {p.naissance ? dateIso(p.naissance) : "non renseignée"}
        </p>
        <p style={{ margin: "0 0 8px", whiteSpace: "pre-wrap" }}>
          <b>Antécédents :</b> {p.antecedents || "non renseignés"}
        </p>
        <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>
          <b>Traitements habituels :</b> {p.traitements || "non renseignés"}
        </p>
      </section>

      <section className="carte">
        <h2>Historique des mesures</h2>
        {mesures.length === 0 ? (
          <p className="vide">Aucune mesure enregistrée.</p>
        ) : (
          <div className="tableau-defil">
            <table>
              <thead>
                <tr><th>Date</th><th>Tension</th><th>Niveau</th><th>Pouls</th><th>Traitement</th><th>Symptômes</th></tr>
              </thead>
              <tbody>
                {mesures.map((m) => (
                  <tr key={m.id}>
                    <td>{dateHeure(m.mesure_le)}</td>
                    <td><b>{m.systole}/{m.diastole}</b></td>
                    <td><span className={`badge badge-${m.niveau}`}>{LIBELLE_NIVEAU[m.niveau]}</span></td>
                    <td>{m.pouls ?? "—"}</td>
                    <td>{m.traitement_pris ? "Pris" : "Non noté"}</td>
                    <td>{m.symptomes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
