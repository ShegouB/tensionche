import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { initiales, dateIso } from "@/lib/dates.js";
import { deconnexion } from "@/app/actions.js";
import InstallLigne from "@/components/InstallLigne.js";
import Icone from "@/components/Icone.js";

export const metadata = { title: "Mon profil" };
export const dynamic = "force-dynamic";

export default async function Profil() {
  const user = await requireRole("patient");
  const r = await query(
    `SELECT p.antecedents, p.traitements, to_char(p.date_naissance, 'YYYY-MM-DD') AS naissance,
            m.prenom AS mp, m.nom AS mn
     FROM patient p JOIN utilisateur m ON m.id = p.medecin_id WHERE p.utilisateur_id = $1`,
    [user.id]
  );
  const p = r.rows[0];
  return (
    <>
      <div className="profil-tete">
        <span className="av av-bleu av-grand">{initiales(user.prenom, user.nom)}</span>
        <div><h1>{user.prenom} {user.nom}</h1><span>Patient</span></div>
      </div>
      <section className="carte">
        <h2 style={{ marginBottom: 12 }}>Mon médecin</h2>
        <p style={{ fontWeight: 800 }}>Dr {p.mp} {p.mn}</p>
      </section>
      <section className="carte">
        <h2 style={{ marginBottom: 12 }}>Mon dossier</h2>
        <dl className="dl">
          <div><dt>Date de naissance</dt><dd>{p.naissance ? dateIso(p.naissance) : "non renseignée"}</dd></div>
          <div><dt>Antécédents</dt><dd>{p.antecedents || "non renseignés"}</dd></div>
          <div><dt>Traitements habituels</dt><dd>{p.traitements || "non renseignés"}</dd></div>
        </dl>
      </section>
      <InstallLigne />
      <form action={deconnexion}>
        <button type="submit" className="btn btn-sortie btn-bloc"><Icone n="out" size={20} /> Se déconnecter</button>
      </form>
    </>
  );
}
