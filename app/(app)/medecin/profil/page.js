import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { initiales } from "@/lib/dates.js";
import { deconnexion } from "@/app/actions.js";
import InstallLigne from "@/components/InstallLigne.js";
import Icone from "@/components/Icone.js";

export const metadata = { title: "Mon profil" };
export const dynamic = "force-dynamic";

export default async function ProfilMedecin() {
  const user = await requireRole("medecin");
  const r = await query("SELECT count(*)::int AS n FROM patient WHERE medecin_id = $1", [user.id]);
  return (
    <>
      <div className="profil-tete">
        <span className="av av-bleu av-grand">{initiales(user.prenom, user.nom)}</span>
        <div><h1>Dr {user.prenom} {user.nom}</h1><span>Médecin</span></div>
      </div>
      <section className="carte">
        <dl className="dl">
          <div><dt>Patients suivis</dt><dd>{r.rows[0].n}</dd></div>
        </dl>
      </section>
      <InstallLigne />
      <form action={deconnexion}>
        <button type="submit" className="btn btn-sortie btn-bloc"><Icone n="out" size={20} /> Se déconnecter</button>
      </form>
    </>
  );
}
