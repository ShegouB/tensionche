import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { basculerCompte, changerMedecin } from "@/app/actions.js";
import { dateRelative } from "@/lib/dates.js";
import Messages from "@/components/Messages.js";
import Link from "next/link";
import { TZ } from "@/lib/dates.js";

export const metadata = { title: "Administration" };
export const dynamic = "force-dynamic";

const ROLES = { patient: "Patient", medecin: "Médecin", coordinateur: "Coordinateur" };

export default async function Admin({ searchParams }) {
  await requireRole("admin");
  const role = ["patient", "medecin", "coordinateur"].includes(searchParams?.role) ? searchParams.role : "tous";
  const q = (typeof searchParams?.q === "string" ? searchParams.q : "").trim().slice(0, 40);
  const [st, comptes, medecins, patients, jr] = await Promise.all([
    query(`SELECT
      (SELECT count(*) FROM utilisateur WHERE role = 'patient' AND actif)::int AS patients,
      (SELECT count(*) FROM utilisateur WHERE role = 'medecin' AND actif)::int AS medecins,
      (SELECT count(*) FROM utilisateur WHERE role = 'coordinateur' AND actif)::int AS coordinateurs,
      (SELECT count(DISTINCT patient_id) FROM mesure WHERE mesure_le > now() - interval '7 days')::int AS actifs7,
      (SELECT count(*) FROM mesure WHERE mesure_le > now() - interval '7 days')::int AS mesures7,
      (SELECT count(*) FROM rappel_envoi WHERE cree_le > now() - interval '7 days' AND statut IN ('envoye', 'simule'))::int AS rappels7,
      (SELECT count(*) FROM rappel_envoi WHERE cree_le > now() - interval '7 days' AND statut = 'echec')::int AS echecs7,
      (SELECT count(*) FROM connexion_tentative WHERE NOT reussie AND cree_le > now() - interval '24 hours')::int AS echecs_connexion`),
    query(`SELECT id, role, identifiant, prenom, nom, actif, cree_le FROM utilisateur WHERE role <> 'admin' AND ($1 = 'tous' OR role = $1) AND ($2 = '' OR (prenom || ' ' || nom || ' ' || identifiant) ILIKE '%' || $2 || '%') ORDER BY role, nom, prenom LIMIT 300`, [role, q]),
    query(`SELECT id, prenom, nom FROM utilisateur WHERE role = 'medecin' AND actif ORDER BY nom`),
    query(`SELECT p.utilisateur_id AS id, u.prenom, u.nom, p.medecin_id FROM patient p JOIN utilisateur u ON u.id = p.utilisateur_id WHERE u.actif ORDER BY u.nom LIMIT 300`),
    query(`SELECT to_char(d::date, 'YYYY-MM-DD') AS jour, count(m.id)::int AS n FROM generate_series((now() AT TIME ZONE $1)::date - 6, (now() AT TIME ZONE $1)::date, interval '1 day') d LEFT JOIN mesure m ON (m.mesure_le AT TIME ZONE $1)::date = d::date GROUP BY d ORDER BY d`, [TZ]),
  ]);
  const s = st.rows[0];
  const max = Math.max(1, ...jr.rows.map((r) => r.n));
  const lien = (r) => `/admin?${new URLSearchParams({ ...(r !== "tous" ? { role: r } : {}), ...(q ? { q } : {}) })}`;
  const cases = [
    [s.patients, "patients actifs"], [s.medecins, "médecins"], [s.coordinateurs, "coordinateurs"],
    [s.actifs7, "patients ayant mesuré (7 j)"], [s.mesures7, "mesures (7 j)"],
    [s.rappels7, "rappels envoyés (7 j)"], [s.echecs7, "rappels en échec (7 j)"], [s.echecs_connexion, "connexions échouées (24 h)"],
  ];
  return (
    <>
      <div className="entete-page"><div className="texte"><h1>Administration</h1><div className="sous">Comptes et fonctionnement. Aucune donnée de santé n'est affichée ici.</div></div></div>
      <Messages searchParams={searchParams} />
      <div className="stats-admin">
        {cases.map(([n, l]) => (<div className="carte stat" key={l}><b>{n}</b><span>{l}</span></div>))}
      </div>

      <section className="carte" style={{ marginTop: 16 }}>
        <h2 style={{ marginBottom: 10 }}>Mesures des 7 derniers jours</h2>
        <div className="barres-7j" role="img" aria-label={`Mesures par jour : ${jr.rows.map((r) => r.n).join(", ")}`}>
          {jr.rows.map((r) => (
            <div key={r.jour}><span className="val">{r.n}</span><i style={{ height: `${Math.max(6, (r.n / max) * 100)}%` }} /><span className="jr">{r.jour.slice(8)}/{r.jour.slice(5, 7)}</span></div>
          ))}
        </div>
      </section>

      <section className="carte" style={{ marginTop: 16 }}>
        <h2 style={{ marginBottom: 10 }}>Comptes</h2>
        <form action="/admin" method="get" className="relance-form" style={{ marginBottom: 10 }}>
          {role !== "tous" && <input type="hidden" name="role" value={role} />}
          <label htmlFor="recherche-compte" className="sr">Rechercher un compte</label>
          <input id="recherche-compte" name="q" type="text" defaultValue={q} placeholder="Rechercher un nom ou un identifiant" />
          <button type="submit" className="btn btn-contour" style={{ minHeight: 44 }}>Chercher</button>
        </form>
        <div className="filtres" role="group" aria-label="Filtrer par rôle" style={{ marginBottom: 8 }}>
          {[["tous", "Tous"], ["patient", "Patients"], ["medecin", "Médecins"], ["coordinateur", "Coordinateurs"]].map(([k, l]) => (
            <Link key={k} href={lien(k)} className={role === k ? "on" : ""}>{l}</Link>
          ))}
        </div>
        {comptes.rows.length === 0 && <p className="vide">Aucun compte ne correspond.</p>}
        <div className="defil">
          <table className="table-hist">
            <thead><tr><th>Nom</th><th>Rôle</th><th>Identifiant</th><th>Créé</th><th></th></tr></thead>
            <tbody>
              {comptes.rows.map((c) => (
                <tr key={c.id}>
                  <td data-l="Nom"><b>{c.prenom} {c.nom}</b>{!c.actif && <span className="badge badge-relance" style={{ marginLeft: 8 }}>Désactivé</span>}</td>
                  <td data-l="Rôle">{ROLES[c.role]}</td>
                  <td className="doux" data-l="Identifiant">{c.identifiant}</td>
                  <td className="doux" data-l="Créé">{dateRelative(c.cree_le)}</td>
                  <td className="act">
                    <form action={basculerCompte}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="actif" value={c.actif ? "0" : "1"} />
                      <button type="submit" className="btn btn-contour" style={{ minHeight: 40, padding: "6px 14px" }}>{c.actif ? "Désactiver" : "Réactiver"}</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="carte" style={{ marginTop: 16 }}>
        <h2 style={{ marginBottom: 8 }}>Médecin référent des patients</h2>
        <div className="defil">
          <table className="table-hist">
            <thead><tr><th>Patient</th><th>Médecin</th><th></th></tr></thead>
            <tbody>
              {patients.rows.map((p) => (
                <tr key={p.id}>
                  <td data-l="Patient"><b>{p.prenom} {p.nom}</b></td>
                  <td colSpan={2} className="act">
                    <form action={changerMedecin} className="relance-form">
                      <input type="hidden" name="patient_id" value={p.id} />
                      <label htmlFor={`med-${p.id}`} className="sr">Médecin référent de {p.prenom} {p.nom}</label>
                      <select id={`med-${p.id}`} name="medecin_id" defaultValue={p.medecin_id}>
                        {medecins.rows.map((m) => (<option key={m.id} value={m.id}>Dr {m.prenom} {m.nom}</option>))}
                      </select>
                      <button type="submit" className="btn btn-contour" style={{ minHeight: 40, padding: "6px 14px" }}>Changer</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
