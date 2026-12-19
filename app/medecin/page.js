import Link from "next/link";
import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { dateHeure } from "@/lib/dates.js";
import { statutPatient, ORDRE_STATUT, LIBELLE_STATUT } from "@/lib/statut.js";
import Messages from "@/components/Messages.js";

export const metadata = { title: "Mes patients — TensioSuivi" };
export const dynamic = "force-dynamic";

export default async function EspaceMedecin({ searchParams }) {
  const user = await requireRole("medecin");

  const pr = await query(
    `SELECT u.id, u.prenom, u.nom FROM patient p JOIN utilisateur u ON u.id = p.utilisateur_id
     WHERE p.medecin_id = $1 ORDER BY u.nom, u.prenom`,
    [user.id]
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

  const patients = pr.rows
    .map((p) => {
      const statut = statutPatient(recentes.filter((m) => m.patient_id === p.id));
      return {
        ...p,
        statut,
        derniere: dernieres.find((m) => m.patient_id === p.id),
        sept: sept.find((s) => s.patient_id === p.id) ?? { n: 0, pris: 0 },
      };
    })
    .sort((a, b) => ORDRE_STATUT[a.statut.code] - ORDRE_STATUT[b.statut.code] || a.nom.localeCompare(b.nom));

  const aTraiter = patients.filter((p) => p.statut.code !== "vert");

  return (
    <>
      <h1>Mes patients</h1>
      <Messages searchParams={searchParams} />

      {patients.length === 0 ? (
        <section className="carte">
          <p className="vide">
            Aucun patient n'est rattaché à votre compte pour l'instant. Vos patients vous choisissent dans la liste des
            médecins lors de leur inscription.
          </p>
        </section>
      ) : (
        <>
          <section className="carte">
            <h2>À traiter en priorité</h2>
            {aTraiter.length === 0 ? (
              <p className="vide">Aucune alerte : tous vos patients sont stables.</p>
            ) : (
              <ul className="alertes-liste">
                {aTraiter.map((p) => (
                  <li key={p.id}>
                    <span className={`badge badge-${p.statut.code}`}>{LIBELLE_STATUT[p.statut.code]}</span>
                    <Link href={`/medecin/${p.id}`}><b>{p.prenom} {p.nom}</b></Link>
                    <span className="aide" style={{ margin: 0 }}>{p.statut.raison}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="carte">
            <h2>Tous mes patients ({patients.length})</h2>
            <div className="tableau-defil">
              <table>
                <thead>
                  <tr><th>Patient</th><th>Statut</th><th>Dernière mesure</th><th>Mesures 7 j</th><th>Traitement pris</th></tr>
                </thead>
                <tbody>
                  {patients.map((p) => (
                    <tr key={p.id}>
                      <td><Link href={`/medecin/${p.id}`}><b>{p.prenom} {p.nom}</b></Link></td>
                      <td><span className={`badge badge-${p.statut.code}`}>{LIBELLE_STATUT[p.statut.code]}</span></td>
                      <td>
                        {p.derniere ? (
                          <>
                            <b>{p.derniere.systole}/{p.derniere.diastole}</b> <span className="aide">{dateHeure(p.derniere.mesure_le)}</span>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>{p.sept.n}</td>
                      <td>{p.sept.n ? `${p.sept.pris}/${p.sept.n}` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}
