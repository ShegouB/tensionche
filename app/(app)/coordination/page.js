import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { listerTousPatients } from "@/lib/medecin.js";
import { tracer } from "@/lib/journal.js";
import { dateRelative, initiales } from "@/lib/dates.js";
import { LIBELLE_STATUT } from "@/lib/statut.js";
import { enregistrerRelance } from "@/app/actions.js";
import Messages from "@/components/Messages.js";
import Icone from "@/components/Icone.js";
import BoutonEnvoi from "@/components/BoutonEnvoi.js";

export const metadata = { title: "Patients à relancer" };
export const dynamic = "force-dynamic";

const AV = { rouge: "av-rouge", orange: "av-orange", relance: "av-relance", vert: "av-vert", attente: "av-relance", arrete: "av-relance" };

export default async function Coordination({ searchParams }) {
  const user = await requireRole("coordinateur");
  await tracer(user.id, "coordination");
  const tous = await listerTousPatients();
  const aTraiter = tous.filter((p) => !["vert", "attente", "arrete"].includes(p.statut.code));
  const ids = aTraiter.map((p) => p.id);
  const rel = ids.length
    ? (await query(
        `SELECT DISTINCT ON (patient_id) patient_id, note, cree_le FROM relance_suivi WHERE patient_id = ANY($1) ORDER BY patient_id, cree_le DESC`, [ids])).rows
    : [];
  return (
    <>
      <div className="entete-page">
        <div className="texte">
          <h1>Patients à relancer</h1>
          <div className="sous">{aTraiter.length} sur {tous.length} patients demandent une action, du plus urgent au moins urgent</div>
        </div>
      </div>
      <Messages searchParams={searchParams} />
      {aTraiter.length === 0 ? (
        <p className="carte vide">Aucun patient à relancer : tous sont stables.</p>
      ) : (
        aTraiter.map((p) => {
          const r = rel.find((x) => x.patient_id === p.id);
          return (
            <section className="carte carte-relance" key={p.id}>
              <div className="relance-tete">
                <span className={`av ${AV[p.statut.code]}`}>{initiales(p.prenom, p.nom)}</span>
                <div className="texte">
                  <b>{p.prenom} {p.nom}</b>
                  <span className="doux">Médecin : Dr {p.med_prenom} {p.med_nom}</span>
                </div>
                <span className={`badge badge-${p.statut.code}`}>{LIBELLE_STATUT[p.statut.code]}</span>
              </div>
              <p className="doux relance-raison">
                {p.statut.raison}{p.derniere ? ` · dernière mesure ${dateRelative(p.derniere.mesure_le).toLowerCase()}` : " · aucune mesure"}
              </p>
              {r && <p className="doux relance-derniere">Dernière relance {dateRelative(r.cree_le).toLowerCase()}{r.note ? ` : ${r.note}` : ""}</p>}
              <form action={enregistrerRelance} className="relance-form">
                <input type="hidden" name="patient_id" value={p.id} />
                <label htmlFor={`note-${p.id}`} className="sr">Note de relance pour {p.prenom} {p.nom}</label>
                <input id={`note-${p.id}`} name="note" type="text" maxLength={300} placeholder="Note (facultatif)" />
                <div className="relance-actions">
                  {p.telephone
                    ? <a className="btn btn-plein" href={`tel:${p.telephone}`}><Icone n="phone" size={20} /> Appeler</a>
                    : <span className="btn btn-contour relance-sans-tel" aria-disabled="true">Numéro non renseigné</span>}
                  <BoutonEnvoi attente="Enregistrement…" className="btn btn-contour">Relance faite</BoutonEnvoi>
                </div>
              </form>
            </section>
          );
        })
      )}
    </>
  );
}
