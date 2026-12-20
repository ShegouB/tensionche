import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { listerPatients } from "@/lib/medecin.js";
import { initiales } from "@/lib/dates.js";
import { deconnexion } from "@/app/actions.js";
import Marque from "@/components/Marque.js";
import Nav from "@/components/Nav.js";
import Icone from "@/components/Icone.js";
import Link from "next/link";

export const dynamic = "force-dynamic";

// Coque de l'application : menu latéral sur ordinateur, barre d'onglets en bas sur mobile.
export default async function CoqueApp({ children }) {
  const user = await getSession();
  if (!user) redirect("/login");

  const badges = {};
  if (user.role === "patient") {
    const r = await query("SELECT count(*)::int AS n FROM conseil WHERE patient_id = $1 AND NOT lu", [user.id]);
    badges.conseils = r.rows[0].n;
  } else {
    const patients = await listerPatients(user.id);
    badges.alertes = patients.filter((p) => p.statut.code === "rouge" || p.statut.code === "relance" || p.statut.code === "orange").length;
  }
  const accueil = user.role === "medecin" ? "/medecin" : "/patient";

  return (
    <div className="coque">
      <aside className="lateral">
        <Marque href={accueil} />
        <Nav role={user.role} badges={badges} variante="lateral" />
        {user.role === "patient" && (
          <Link href="/patient/saisie" className="btn btn-plein">
            <Icone n="plus" size={20} w={2.6} /> Saisir ma mesure
          </Link>
        )}
        <div className="lateral-bas">
          <span className="av av-bleu">{initiales(user.prenom, user.nom)}</span>
          <div>
            <div className="nom">{user.role === "medecin" ? "Dr " : ""}{user.prenom} {user.nom}</div>
            <form action={deconnexion}>
              <button type="submit">Se déconnecter</button>
            </form>
          </div>
        </div>
      </aside>
      <div className="coque-contenu">
        <main className="app-main">{children}</main>
      </div>
      <Nav role={user.role} badges={badges} variante="onglets" />
    </div>
  );
}
