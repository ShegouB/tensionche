import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { dateRelative, dateIso, dateLongue, initiales } from "@/lib/dates.js";
import { LIBELLE_NIVEAU } from "@/lib/rules.js";
import { statutPatient, etatSuivi, LIBELLE_STATUT } from "@/lib/statut.js";
import { lirePeriode } from "@/lib/periode.js";
import Courbe from "@/components/Courbe.js";
import Periode from "@/components/Periode.js";
import Messages from "@/components/Messages.js";
import Icone from "@/components/Icone.js";
import BoutonEnvoi from "@/components/BoutonEnvoi.js";
import { envoyerConseil, modifierSeuils, ajouterBilan, changerTraitement, demarrerSuivi, arreterSuivi } from "@/app/actions.js";
import { listerChangements } from "@/lib/traitements.js";
import { calculerSeries } from "@/lib/series.js";
import { tracer } from "@/lib/journal.js";
import { imc, categorieImc } from "@/lib/imc.js";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dossier patient" };

const AV = { rouge: "av-rouge", orange: "av-orange", relance: "av-relance", vert: "av-vert", attente: "av-relance", arrete: "av-relance" };
const MODELES = ["Reposez-vous et mesurez à nouveau", "Appelez-moi", "Consultation à prévoir"];

export default async function DossierPatient({ params, searchParams }) {
  const user = await requireRole("medecin");
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();
  const per = lirePeriode(searchParams, 30);
  const onglet = ["resume", "mesures", "bilans", "conseils"].includes(searchParams?.onglet) ? searchParams.onglet : "resume";

  const pr = await query(
    `SELECT u.prenom, u.nom, p.antecedents, p.traitements, to_char(p.date_naissance, 'YYYY-MM-DD') AS naissance,
            p.seuil_sys_orange, p.seuil_dia_orange, p.seuil_sys_rouge, p.seuil_dia_rouge, p.poids_kg, p.taille_cm, p.suivi_debut, p.suivi_fin, p.suivi_motif
     FROM patient p JOIN utilisateur u ON u.id = p.utilisateur_id
     WHERE p.utilisateur_id = $1 AND p.medecin_id = $2`,
    [id, user.id]
  );
  if (!pr.rows.length) notFound();
  const p = pr.rows[0];
  await tracer(user.id, "consultation", id);
  const bilans = (await query("SELECT *, to_char(date_bilan, 'YYYY-MM-DD') AS jour FROM bilan WHERE patient_id = $1 ORDER BY date_bilan DESC, id DESC LIMIT 5", [id])).rows;
  const valImc = imc(p.poids_kg, p.taille_cm);
  const changements = await listerChangements(id);

  const [mr, cr, rr] = await Promise.all([
    query("SELECT * FROM mesure WHERE patient_id = $1 AND mesure_le > now() - ($2 || ' days')::interval ORDER BY mesure_le DESC LIMIT 1500", [id, String(per)]),
    query("SELECT * FROM conseil WHERE patient_id = $1 ORDER BY cree_le DESC LIMIT 5", [id]),
    query("SELECT * FROM mesure WHERE patient_id = $1 AND mesure_le > now() - interval '14 days' ORDER BY mesure_le DESC", [id]),
  ]);
  const mesures = mr.rows;
  const statut = statutPatient(rr.rows, new Date(), { debut: p.suivi_debut, fin: p.suivi_fin });
  const etat = etatSuivi({ debut: p.suivi_debut, fin: p.suivi_fin });
  const series = calculerSeries(rr.rows.map((m) => m.mesure_le), p.suivi_debut, p.suivi_fin);
  const derniere = rr.rows[0];
  const dernierMsg = statut.code === "rouge" && derniere
    ? `${derniere.systole}/${derniere.diastole} mmHg ${dateRelative(derniere.mesure_le).toLowerCase()}${derniere.symptomes ? `, symptômes : ${derniere.symptomes}` : ""}.`
    : statut.raison + ".";

  return (
    <>
      <Link href="/medecin" className="lien-voir" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        <Icone n="back" size={18} /> Mes patients
      </Link>
      <div className="entete-page">
        <span className={`av av-grand ${AV[statut.code]}`}>{initiales(p.prenom, p.nom)}</span>
        <div className="texte">
          <h1>{p.prenom} {p.nom} <span className={`badge badge-${statut.code}`} style={{ verticalAlign: "middle" }}>{LIBELLE_STATUT[statut.code]}</span></h1>
          <div className="sous">
            {[p.naissance ? `Né(e) le ${dateIso(p.naissance)}` : null, p.antecedents ? p.antecedents.split("\n")[0].slice(0, 60) : null, etat === "actif" ? `Suivi depuis le ${dateLongue(new Date(p.suivi_debut)).toLowerCase()}` : etat === "arrete" ? "Suivi arrêté" : "Suivi non démarré"].filter(Boolean).join(" · ")}
          </div>
        </div>
      </div>
      <Messages searchParams={searchParams} />

      {!["arrete", "attente"].includes(statut.code) && (<div className={`alerte-dossier ${statut.code}`}>
        <span className="ico"><Icone n={statut.code === "vert" ? "check" : "cardio"} size={22} /></span>
        <div>
          <b>{statut.code === "rouge" ? "Mesure très élevée ou symptômes" : LIBELLE_STATUT[statut.code]}</b>
          {dernierMsg}
        </div>
      </div>)}

      <section className="carte bloc-suivi" aria-label="Suivi du patient">
        {etat === "actif" ? (
          <>
            <p className="etat">Suivi en cours depuis le {dateLongue(new Date(p.suivi_debut)).toLowerCase()}</p>
            <p>
              {series.sans > 0 ? (
                <span className="chip-serie chip-serie-rate">{series.sans} jour{series.sans > 1 ? "s" : ""} sans mesure de suite</span>
              ) : series.avec > 0 ? (
                <span className="chip-serie chip-serie-ok">{series.avec} jour{series.avec > 1 ? "s" : ""} de suite avec mesure</span>
              ) : (
                <span className="chip-serie chip-serie-ok">Première mesure attendue aujourd'hui</span>
              )}
            </p>
            <p className="doux">Rappels (4 par jour maximum), alertes et statuts sont actifs pour ce patient.</p>
            <form action={arreterSuivi} className="relance-form">
              <input type="hidden" name="patient_id" value={id} />
              <label htmlFor="motif" className="sr">Motif de l'arrêt (facultatif)</label>
              <input id="motif" name="motif" type="text" maxLength={200} placeholder="Motif (facultatif), par exemple tension stabilisée" />
              <BoutonEnvoi attente="Arrêt…" className="btn btn-contour" style={{ minHeight: 44 }}>Arrêter le suivi</BoutonEnvoi>
            </form>
          </>
        ) : (
          <>
            <p className="etat">{etat === "arrete" ? `Suivi arrêté le ${dateLongue(new Date(p.suivi_fin)).toLowerCase()}${p.suivi_motif ? ` (${p.suivi_motif})` : ""}` : "Suivi non démarré"}</p>
            <p className="doux">{etat === "arrete" ? "Plus de rappels ni d'alertes. Vous pouvez reprendre le suivi à tout moment." : "Tant que le suivi n'est pas démarré, ce patient ne reçoit aucun rappel et n'apparaît pas à relancer."}</p>
            <form action={demarrerSuivi}>
              <input type="hidden" name="patient_id" value={id} />
              <BoutonEnvoi attente="Démarrage…" className="btn btn-plein btn-bloc">{etat === "arrete" ? "Reprendre le suivi" : "Démarrer le suivi"}</BoutonEnvoi>
            </form>
          </>
        )}
      </section>

      <nav className="onglets-dossier" aria-label="Sections du dossier">
        {[["resume", "Résumé"], ["mesures", "Mesures"], ["bilans", "Bilans"], ["conseils", "Conseils"]].map(([k, l]) => (
          <Link key={k} href={`/medecin/${id}?onglet=${k}&p=${per}`} className={onglet === k ? "on" : ""} aria-current={onglet === k ? "page" : undefined} scroll={false}>{l}</Link>
        ))}
      </nav>

      <div className="grille-2 dossier-cols" data-on={onglet}>
        <div className="pile">
          <section className="carte dc-evol" data-t="resume">
            <div className="carte-tete">
              <h2 className="h-ico"><i><Icone n="hist" size={19} /></i>Évolution de la tension</h2>
              <Periode base={`/medecin/${id}`} courante={per} />
            </div>
            <Courbe mesures={[...mesures].reverse()} seuils={p} rouge marqueurs={changements} />
          </section>

        </div>

        <div className="pile">
          <section className="carte dc-conseil" id="conseil" data-t="conseils">
            <h2 className="h-ico"><i><Icone n="msg" size={19} /></i>Envoyer un conseil</h2>
            <form action={envoyerConseil}>
              <input type="hidden" name="patient_id" value={id} />
              <label htmlFor="texte" className="sr">Votre conseil au patient</label>
              <textarea id="texte" name="texte" maxLength={1000} required placeholder="Votre conseil au patient…" style={{ marginTop: 12 }} />
              <p className="champ-aide" style={{ margin: "6px 0 0" }}>Exemples : {MODELES.join(" · ")}</p>
              <BoutonEnvoi attente="Envoi…" style={{ marginTop: 12 }}>Envoyer au patient</BoutonEnvoi>
            </form>
            {cr.rows.length > 0 && (
              <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
                {cr.rows.map((c) => (
                  <div className="conseil" key={c.id}>
                    <small style={{ marginTop: 0 }}>{dateRelative(c.cree_le)} · {c.lu ? "lu" : "pas encore lu"}</small>
                    <p>{c.texte}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="carte dc-seuils" data-t="conseils">
            <h2 className="h-ico"><i><Icone n="shield" size={19} /></i>Seuils d'alerte</h2>
            <p className="champ-aide" style={{ margin: "4px 0 0" }}>Valeurs par défaut à valider avec le cardiologue.</p>
            <form action={modifierSeuils}>
              <input type="hidden" name="patient_id" value={id} />
              <div className="deux">
                <div><label htmlFor="seuil_sys_orange">Systole orange</label><input id="seuil_sys_orange" name="seuil_sys_orange" type="number" inputMode="numeric" defaultValue={p.seuil_sys_orange} required /></div>
                <div><label htmlFor="seuil_dia_orange">Diastole orange</label><input id="seuil_dia_orange" name="seuil_dia_orange" type="number" inputMode="numeric" defaultValue={p.seuil_dia_orange} required /></div>
                <div><label htmlFor="seuil_sys_rouge">Systole rouge</label><input id="seuil_sys_rouge" name="seuil_sys_rouge" type="number" inputMode="numeric" defaultValue={p.seuil_sys_rouge} required /></div>
                <div><label htmlFor="seuil_dia_rouge">Diastole rouge</label><input id="seuil_dia_rouge" name="seuil_dia_rouge" type="number" inputMode="numeric" defaultValue={p.seuil_dia_rouge} required /></div>
              </div>
              <BoutonEnvoi attente="Enregistrement…" className="btn btn-contour btn-bloc" style={{ marginTop: 14 }}>Enregistrer les seuils</BoutonEnvoi>
            </form>
          </section>

          <section className="carte dossier-info dc-dossier" data-t="resume">
            <h2 className="h-ico"><i><Icone n="user" size={19} /></i>Dossier</h2>
            <p><b>Antécédents</b>{p.antecedents || "non renseignés"}</p>
            <p><b>Traitements habituels</b>{p.traitements || "non renseignés"}</p>
            {changements.length > 0 && (
              <p><b>Changements de traitement</b>{[...changements].reverse().slice(0, 4).map((c) => `${dateIso(c.jour)} : ${c.description}`).join(" · ")}</p>
            )}
            <form action={changerTraitement} className="form-traitement">
              <input type="hidden" name="patient_id" value={id} />
              <label htmlFor="debut">Nouveau traitement ou changement</label>
              <div className="deux">
                <div><label htmlFor="debut" className="champ-aide">À partir du</label><input id="debut" name="debut" type="date" required max={new Date().toISOString().slice(0, 10)} /></div>
                <div><label htmlFor="description" className="champ-aide">Traitement (molécules, doses)</label><input id="description" name="description" type="text" maxLength={500} required placeholder="Amlodipine 5 mg" /></div>
              </div>
              <BoutonEnvoi attente="Enregistrement…" className="btn btn-contour btn-bloc" style={{ marginTop: 10 }}>Enregistrer le changement</BoutonEnvoi>
            </form>
            <p><b>Poids et taille</b>{p.poids_kg && p.taille_cm ? `${Number(p.poids_kg)} kg · ${p.taille_cm} cm · IMC ${String(valImc).replace(".", ",")} (${categorieImc(valImc).toLowerCase()})` : "non renseignés par le patient"}</p>
          </section>

          <section className="carte dc-bilans" data-t="bilans">
            <h2 className="h-ico"><i><Icone n="check" size={19} /></i>Bilans biologiques</h2>
            {bilans.length === 0 ? <p className="vide" style={{ margin: "8px 0" }}>Aucun bilan enregistré.</p> : (
              <div className="defil">
                <table className="table-hist">
                  <thead><tr><th>Date</th><th>Créatinine</th><th>ALAT</th><th>LDL</th><th>Glycémie</th></tr></thead>
                  <tbody>
                    {bilans.map((b) => (
                      <tr key={b.id}>
                        <td className="doux" data-l="Date">{dateIso(b.jour)}</td>
                        <td data-l="Créatinine">{b.creatinine ?? "—"}</td><td data-l="ALAT">{b.alat ?? "—"}</td><td data-l="LDL">{b.ldl ?? "—"}</td><td data-l="Glycémie">{b.glycemie ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="champ-aide" style={{ margin: "6px 0 0" }}>Créatinine en µmol/L · ALAT en UI/L · LDL et glycémie en g/L.</p>
              </div>
            )}
            <form action={ajouterBilan} id="bilan">
              <input type="hidden" name="patient_id" value={id} />
              <div className="deux" style={{ marginTop: 12 }}>
                <div><label htmlFor="date_bilan">Date du bilan</label><input id="date_bilan" name="date_bilan" type="date" required /></div>
                <div><label htmlFor="creatinine">Créatinine (µmol/L)</label><input id="creatinine" name="creatinine" type="text" inputMode="decimal" /></div>
                <div><label htmlFor="alat">ALAT (UI/L)</label><input id="alat" name="alat" type="text" inputMode="numeric" /></div>
                <div><label htmlFor="ldl">LDL (g/L)</label><input id="ldl" name="ldl" type="text" inputMode="decimal" /></div>
                <div><label htmlFor="glycemie">Glycémie (g/L)</label><input id="glycemie" name="glycemie" type="text" inputMode="decimal" /></div>
              </div>
              <BoutonEnvoi attente="Enregistrement…" className="btn btn-contour btn-bloc" style={{ marginTop: 14 }}>Ajouter le bilan</BoutonEnvoi>
            </form>
          </section>
        </div>
        <section className="carte dc-hist" data-t="mesures">
            <h2 className="h-ico" style={{ marginBottom: 6 }}><i><Icone n="hist" size={19} /></i>Historique des mesures</h2>
            {mesures.length === 0 ? (
              <p className="vide">Aucune mesure sur cette période.</p>
            ) : (
              <div className="defil">
                <table className="table-hist">
                  <thead>
                    <tr><th>Date</th><th>Tension</th><th>Niveau</th><th>Pouls</th><th>Traitement</th><th>Symptômes</th></tr>
                  </thead>
                  <tbody>
                    {mesures.map((m) => (
                      <tr key={m.id}>
                        <td className="doux" data-l="Date">{dateRelative(m.mesure_le)}</td>
                        <td data-l="Tension"><b>{m.systole}/{m.diastole}</b></td>
                        <td data-l="Niveau"><span className={`badge badge-${m.niveau}`}>{LIBELLE_NIVEAU[m.niveau]}</span></td>
                        <td data-l="Pouls">{m.pouls ?? "—"}</td>
                        <td data-l="Traitement">{m.traitement_pris ? "Pris" : "Non noté"}</td>
                        <td data-l="Symptômes">{m.symptomes || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
      </div>
    </>
  );
}
