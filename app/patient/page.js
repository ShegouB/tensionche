import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { TZ, dateHeure } from "@/lib/dates.js";
import { MESSAGES, LIBELLE_NIVEAU } from "@/lib/rules.js";
import Courbe from "@/components/Courbe.js";
import Messages from "@/components/Messages.js";
import { saisirMesure } from "../actions.js";

export const metadata = { title: "Mon suivi — TensioSuivi" };
export const dynamic = "force-dynamic";

export default async function EspacePatient({ searchParams }) {
  const user = await requireRole("patient");

  const [pr, mr, cr, jr, sr] = await Promise.all([
    query(
      `SELECT p.*, m.prenom AS med_prenom, m.nom AS med_nom
       FROM patient p JOIN utilisateur m ON m.id = p.medecin_id WHERE p.utilisateur_id = $1`,
      [user.id]
    ),
    query("SELECT * FROM mesure WHERE patient_id = $1 ORDER BY mesure_le DESC LIMIT 30", [user.id]),
    query(
      `SELECT c.*, u.prenom, u.nom FROM conseil c JOIN utilisateur u ON u.id = c.medecin_id
       WHERE c.patient_id = $1 ORDER BY c.cree_le DESC LIMIT 10`,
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
  ]);
  const patient = pr.rows[0];
  const mesures = mr.rows;
  const conseils = cr.rows;
  const faitAujourdhui = jr.rows[0].fait;
  const sept = sr.rows[0];

  if (conseils.some((c) => !c.lu)) {
    await query("UPDATE conseil SET lu = TRUE WHERE patient_id = $1 AND NOT lu", [user.id]);
  }

  const retour = MESSAGES[searchParams?.r];
  const derniere = mesures[0];

  return (
    <>
      <h1>Mon suivi</h1>
      <Messages searchParams={searchParams} />

      {retour && (
        <div className={`alerte retour-${searchParams.r}`} role="status">
          <strong>{retour.titre}</strong>
          {retour.texte}
        </div>
      )}

      {!faitAujourdhui && !retour && (
        <div className="alerte alerte-info" role="status">
          <strong>Votre mesure du jour n'est pas encore saisie.</strong>
          Mesurez votre tension puis enregistrez-la ci-dessous.
        </div>
      )}

      <div className="grille-2">
        <section className="carte">
          <h2>Saisir ma tension</h2>
          <form action={saisirMesure}>
            <div className="ligne-champs">
              <div>
                <label htmlFor="systole">Systole</label>
                <input id="systole" name="systole" type="number" inputMode="numeric" min="60" max="260" required placeholder="ex. 135" />
              </div>
              <div>
                <label htmlFor="diastole">Diastole</label>
                <input id="diastole" name="diastole" type="number" inputMode="numeric" min="30" max="160" required placeholder="ex. 85" />
              </div>
              <div>
                <label htmlFor="pouls">Pouls</label>
                <input id="pouls" name="pouls" type="number" inputMode="numeric" min="30" max="220" placeholder="ex. 72" />
              </div>
            </div>
            <label className="case" htmlFor="traitement_pris">
              <input id="traitement_pris" name="traitement_pris" type="checkbox" />
              <span>J'ai pris mon traitement aujourd'hui</span>
            </label>
            <label className="case" htmlFor="symptomes_oui">
              <input id="symptomes_oui" name="symptomes_oui" type="checkbox" />
              <span>J'ai des symptômes (maux de tête forts, vertiges, douleur dans la poitrine, vision trouble…)</span>
            </label>
            <label htmlFor="symptomes">Précisions sur les symptômes <span className="champ-aide">(facultatif)</span></label>
            <input id="symptomes" name="symptomes" type="text" maxLength={500} />
            <button className="btn btn-bloc" type="submit">Enregistrer ma mesure</button>
          </form>
          <details style={{ marginTop: 16 }}>
            <summary>Comment bien mesurer ma tension</summary>
            <ol>
              <li>Restez assis 5 minutes, le dos soutenu, sans parler.</li>
              <li>Ni café ni tabac dans la demi-heure qui précède.</li>
              <li>Posez le bras sur une table, à hauteur du cœur, avec un brassard à la bonne taille.</li>
              <li>Faites deux mesures à une minute d'intervalle et saisissez la dernière.</li>
              <li>Mesurez aux mêmes heures, matin et soir, comme prescrit.</li>
            </ol>
          </details>
        </section>

        <section className="carte">
          <h2>Mon médecin</h2>
          <p style={{ margin: "0 0 12px" }}>
            Dr {patient.med_prenom} {patient.med_nom}
          </p>
          <div className="chiffres">
            <div className="chiffre">
              <b>{derniere ? `${derniere.systole}/${derniere.diastole}` : "—"}</b>
              <span>Dernière mesure</span>
            </div>
            <div className="chiffre">
              <b>{sept.n}</b>
              <span>Mesures sur 7 jours</span>
            </div>
            <div className="chiffre">
              <b>{sept.pris}/{sept.n}</b>
              <span>Traitement pris</span>
            </div>
          </div>
          {derniere && (
            <p className="aide">
              {dateHeure(derniere.mesure_le)} — <span className={`badge badge-${derniere.niveau}`}>{LIBELLE_NIVEAU[derniere.niveau]}</span>
            </p>
          )}
          <h3 style={{ marginTop: 16 }}>Conseils de mon médecin</h3>
          {conseils.length === 0 ? (
            <p className="vide">Aucun conseil pour le moment.</p>
          ) : (
            conseils.map((c) => (
              <div className="conseil" key={c.id}>
                <small>
                  Dr {c.prenom} {c.nom} — {dateHeure(c.cree_le)}
                  {!c.lu && <span className="badge badge-nouveau">Nouveau</span>}
                </small>
                <div style={{ whiteSpace: "pre-wrap" }}>{c.texte}</div>
              </div>
            ))
          )}
        </section>
      </div>

      <section className="carte">
        <h2>Évolution de ma tension</h2>
        <Courbe mesures={[...mesures].reverse()} seuils={patient} />
      </section>

      <section className="carte">
        <h2>Mon historique</h2>
        {mesures.length === 0 ? (
          <p className="vide">Aucune mesure pour le moment.</p>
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
