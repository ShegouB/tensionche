import Link from "next/link";
import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { TZ, dateLongue, dateRelative, initiales } from "@/lib/dates.js";
import { calculerSeries } from "@/lib/series.js";
import { MESSAGES, LIBELLE_NIVEAU } from "@/lib/rules.js";
import { lirePeriode } from "@/lib/periode.js";
import Courbe from "@/components/Courbe.js";
import { listerChangements } from "@/lib/traitements.js";
import Periode from "@/components/Periode.js";
import Messages from "@/components/Messages.js";
import Icone from "@/components/Icone.js";
import Compte from "@/components/Compte.js";
import Vibre from "@/components/Vibre.js";

export const metadata = { title: "Mon suivi" };
export const dynamic = "force-dynamic";

export default async function AccueilPatient({ searchParams }) {
  const user = await requireRole("patient");
  const p = lirePeriode(searchParams, 7);

  const [pr, mr, cr, jr, sr, dr] = await Promise.all([
    query("SELECT * FROM patient WHERE utilisateur_id = $1", [user.id]),
    query(
      "SELECT * FROM mesure WHERE patient_id = $1 AND mesure_le > now() - ($2 || ' days')::interval ORDER BY mesure_le DESC LIMIT 1500",
      [user.id, String(p)]
    ),
    query(
      `SELECT c.*, u.prenom, u.nom FROM conseil c JOIN utilisateur u ON u.id = c.medecin_id
       WHERE c.patient_id = $1 ORDER BY c.cree_le DESC LIMIT 1`,
      [user.id]
    ),
    query(
      `SELECT EXISTS (
         SELECT 1 FROM mesure WHERE patient_id = $1
         AND (mesure_le AT TIME ZONE $2)::date = (now() AT TIME ZONE $2)::date
       ) AS fait`,
      [user.id, TZ]
    ),
    query(
      `SELECT count(*)::int AS n, count(*) FILTER (WHERE traitement_pris)::int AS pris
       FROM mesure WHERE patient_id = $1 AND mesure_le > now() - interval '7 days'`,
      [user.id]
    ),
    query("SELECT mesure_le FROM mesure WHERE patient_id = $1 AND mesure_le > now() - interval '40 days'", [user.id]),
  ]);
  const patient = pr.rows[0];
  const mesures = mr.rows;
  const conseil = cr.rows[0];
  const fait = jr.rows[0].fait;
  const sept = sr.rows[0];
  const { avec: serie, sans, jours: sept_jours } = calculerSeries(dr.rows.map((r) => r.mesure_le), patient.suivi_debut, patient.suivi_fin);
  const faitsSur7 = sept_jours.filter((j) => j.etat === "fait").length;
  const heure = Number(new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, hour: "numeric", hour12: false }).format(new Date()));
  const salut = heure >= 18 || heure < 5 ? "Bonsoir" : "Bonjour";
  const creneau = heure >= 14 ? "du soir" : "du matin";
  const derniere = mesures[0] ?? (await query("SELECT * FROM mesure WHERE patient_id = $1 ORDER BY mesure_le DESC LIMIT 1", [user.id])).rows[0];
  const retour = MESSAGES[searchParams?.r];

  return (
    <>
      <div className="entete-page">
        <span className="av av-bleu av-grand" style={{ width: 48, height: 48, fontSize: "1rem" }}>{initiales(user.prenom, user.nom)}</span>
        <div className="texte">
          <h1>{salut}, {user.prenom}</h1>
          <div className="sous">{dateLongue()}</div>
        </div>
      </div>

      <Messages searchParams={searchParams} />

      {!patient.suivi_debut && (
        <div className="alerte alerte-info" role="status">
          <div><strong>En attente du démarrage de votre suivi.</strong>Votre médecin va démarrer votre suivi. Dès ce moment, vous recevrez vos rappels de mesure. Vous pouvez déjà saisir une mesure.</div>
        </div>
      )}
      {patient.suivi_debut && patient.suivi_fin && (
        <div className="alerte alerte-info" role="status">
          <div><strong>Votre suivi est terminé.</strong>Votre médecin a mis fin au suivi{patient.suivi_motif ? ` (${patient.suivi_motif})` : ""}. Les rappels sont arrêtés ; vous pouvez continuer à saisir des mesures.</div>
        </div>
      )}

      {retour && (
        <div className={`alerte retour retour-${searchParams.r}`} role="status">
          <span className={`retour-ico ico-${searchParams.r}`}><Icone n={searchParams.r === "vert" ? "check" : "cardio"} size={24} w={2.4} /></span>
          <div><strong>{retour.titre}</strong>{retour.texte}</div>
          <Vibre motif={searchParams.r === "rouge" ? [90, 60, 90] : [40]} />
        </div>
      )}

      <div className="acc-grille">
        <div className="acc-col acc-g">
      <div data-bande className={`defi${fait ? " defi-fait" : ""}`}>
        <svg className="defi-ecg" viewBox="0 0 390 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70h90l14-34 22 66 18-48 12 16h60l14-30 22 58 16-44h122" /></svg>
        <small>
          <Icone n={fait ? "check" : "clock"} size={16} w={2.6} />
          {fait ? "Mesure du jour enregistrée" : `Mesure ${creneau} à faire`}
        </small>
        <h2>{fait ? "Merci, votre médecin a bien reçu votre mesure." : "Prenez 5 minutes de repos, puis mesurez."}</h2>
        <div className="serie-jours" role="img" aria-label={`7 derniers jours : ${faitsSur7} avec mesure${sans > 0 ? `, ${sans} jour${sans > 1 ? "s" : ""} sans mesure de suite` : ""}`}>
          {sept_jours.map((j) => (
            <span key={j.cle} className={j.etat === "fait" ? "ok" : j.etat === "manque" ? "rate" : ""}>
              {j.etat === "fait" ? <Icone n="check" size={14} w={3} /> : j.etat === "manque" ? <Icone n="close" size={14} w={3} /> : null}
            </span>
          ))}
          {sans > 0 ? <em className="em-rate">{sans} jour{sans > 1 ? "s" : ""} sans mesure</em> : serie > 1 ? <em>{serie} jours de suite</em> : null}
        </div>
        <Link href="/patient/saisie" className={`btn btn-grand ${fait ? "btn-contour" : "btn-blanc"}`}>
          <Icone n="plus" size={20} w={2.6} /> {fait ? "Saisir une autre mesure" : "Saisir ma mesure"}
        </Link>
      </div>

      <section className="carte">
        <div className="carte-tete">
          <h2 className="h-ico"><i><Icone n="hist" size={19} /></i>Mon évolution</h2>
          <Periode base="/patient" courante={p} />
        </div>
        <Courbe mesures={[...mesures].reverse()} seuils={patient} marqueurs={await listerChangements(user.id)} />
      </section>

        </div>
        <div className="acc-col acc-d">
      <div className="grille-2">
        <section className="carte derniere">
          <div className="carte-tete">
            <span className="h-ico doux" style={{ fontWeight: 700, fontSize: ".95rem" }}><i><Icone n="cardio" size={19} /></i>Dernière mesure</span>
            {derniere && <span className={`badge badge-${derniere.niveau}`}>{LIBELLE_NIVEAU[derniere.niveau]}</span>}
          </div>
          {derniere ? (
            <>
              <div className="valeur"><Compte v={derniere.systole} />/<Compte v={derniere.diastole} /><span>mmHg</span></div>
              <p className="doux" style={{ fontSize: ".85rem", marginTop: 8 }}>
                {dateRelative(derniere.mesure_le)}{derniere.pouls ? ` · pouls ${derniere.pouls}` : ""}
              </p>
            </>
          ) : (
            <p className="vide" style={{ marginTop: 8 }}>Aucune mesure pour le moment.</p>
          )}
        </section>

        <div className="chiffres">
          <div className="chiffre"><b><Compte v={sept.n} /></b><span>mesures sur 7 jours</span></div>
          <div className="chiffre"><b>{sept.pris}/{sept.n}</b><span>traitement pris</span></div>
          {sans > 0 ? (
            <div className="chiffre chiffre-rouge"><b><Compte v={sans} /> j</b><span>sans mesure de suite</span></div>
          ) : (
            <div className="chiffre chiffre-serie"><b><Compte v={serie} /> j</b><span>{serie > 1 ? "de suite, bravo" : "de suite"}</span></div>
          )}
        </div>
      </div>

      {conseil && (
        <div className="conseil">
          <div className="tete">
            <b>Dr {conseil.prenom} {conseil.nom}</b>
            {!conseil.lu && <span className="badge badge-nouveau">Nouveau</span>}
          </div>
          <p>{conseil.texte}</p>
          <small>{dateRelative(conseil.cree_le)} · <Link href="/patient/conseils" className="lien-voir">Voir tous les conseils</Link></small>
        </div>
      )}

      {mesures.length > 0 && (
        <div className="acc-hist">
          <div className="carte-tete" style={{ marginBottom: 0 }}>
            <span className="sous-titre-page">Mon historique</span>
            <Link href="/patient/historique" className="lien-voir">Tout voir</Link>
          </div>
          <div className="liste">
            {mesures.slice(0, 3).map((m) => (
              <div className="ligne" key={m.id}>
                <div>
                  <div className="gros">{m.systole}/{m.diastole}</div>
                  <div className="petit">{dateRelative(m.mesure_le)}</div>
                </div>
                <span className={`badge badge-${m.niveau}`}>{LIBELLE_NIVEAU[m.niveau]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
        </div>
      </div>
      <p className="avertissement">
        Cette application aide au suivi mais ne remplace pas un avis médical. En cas de symptômes ou de malaise, contactez immédiatement un médecin ou les urgences.
      </p>
    </>
  );
}
