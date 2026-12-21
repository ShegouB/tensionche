import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { initiales, dateRelative } from "@/lib/dates.js";
import { LIBELLE_ACTION } from "@/lib/journal.js";
import { deconnexion } from "@/app/actions.js";
import InstallLigne from "@/components/InstallLigne.js";
import Icone from "@/components/Icone.js";
import EditionProfil from "@/components/EditionProfil.js";
import Messages from "@/components/Messages.js";

export const metadata = { title: "Mon profil" };
export const dynamic = "force-dynamic";

export default async function ProfilMedecin({ searchParams }) {
  const user = await requireRole("medecin");
  const r = await query("SELECT count(*)::int AS n FROM patient WHERE medecin_id = $1", [user.id]);
  const j = (await query(
    `SELECT j.action, j.cree_le, u.prenom, u.nom FROM journal_acces j LEFT JOIN utilisateur u ON u.id = j.patient_id
     WHERE j.utilisateur_id = $1 ORDER BY j.cree_le DESC LIMIT 12`, [user.id])).rows;
  return (
    <>
      <div className="profil-tete">
        <span className="av av-bleu av-grand">{initiales(user.prenom, user.nom)}</span>
        <div><h1>Dr {user.prenom} {user.nom}</h1><span>Médecin</span></div>
      </div>
      <Messages searchParams={searchParams} />
      <EditionProfil user={user} />
      <section className="carte">
        <dl className="dl">
          <div><dt>Patients suivis</dt><dd>{r.rows[0].n}</dd></div>
        </dl>
      </section>
      <section className="carte">
        <h2 style={{ marginBottom: 6 }}>Journal de mes accès</h2>
        {j.length === 0 ? <p className="doux">Aucun accès enregistré.</p> : (
          <ul className="liste-acces">
            {j.map((a, i) => (
              <li key={i}>Vous {LIBELLE_ACTION[a.action] ?? a.action}{a.nom ? <> de <b>{a.prenom} {a.nom}</b></> : null}<small>{dateRelative(a.cree_le)}</small></li>
            ))}
          </ul>
        )}
      </section>
      <InstallLigne />
      <form action={deconnexion}>
        <button type="submit" className="btn btn-sortie btn-bloc"><Icone n="out" size={20} /> Se déconnecter</button>
      </form>
    </>
  );
}
