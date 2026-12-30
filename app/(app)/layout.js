import { redirect } from "next/navigation";
import { getSession, accueilDe } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { listerPatients, listerTousPatients } from "@/lib/medecin.js";
import { initiales } from "@/lib/dates.js";
import { deconnexion } from "@/app/actions.js";
import BandeAurore from "@/components/BandeAurore.js";
import Marque from "@/components/Marque.js";
import Nav from "@/components/Nav.js";
import Icone from "@/components/Icone.js";
import InviteNotifications from "@/components/InviteNotifications.js";
import { pushConfigure } from "@/lib/notifier.js";
import Link from "next/link";

export const dynamic = "force-dynamic";

// Coque de l'application : menu latéral sur ordinateur, barre d'onglets en bas sur mobile.
export default async function CoqueApp({ children }) {
  const user = await getSession();
  if (!user) redirect("/login");

  const badges = {};
  badges.notifs = (await query("SELECT count(*)::int AS n FROM notification WHERE utilisateur_id = $1 AND NOT lue", [user.id])).rows[0].n;
  if (user.role === "patient") {
    const r = await query("SELECT count(*)::int AS n FROM conseil WHERE patient_id = $1 AND NOT lu", [user.id]);
    badges.conseils = r.rows[0].n;
  } else if (user.role === "admin") {
    // pas de pastille pour l'administrateur
  } else if (user.role === "coordinateur") {
    const patients = await listerTousPatients();
    badges.relances = patients.filter((p) => ["rouge", "orange", "relance"].includes(p.statut.code)).length;
  } else {
    const patients = await listerPatients(user.id);
    badges.alertes = patients.filter((p) => p.statut.code === "rouge" || p.statut.code === "relance" || p.statut.code === "orange").length;
  }
  const accueil = accueilDe(user.role);

  return (
    <div className="coque">
      {pushConfigure() && <InviteNotifications clePublique={process.env.VAPID_PUBLIC_KEY} />}
      <aside className="lateral">
        <Marque href={accueil} clair />
        <Nav role={user.role} badges={badges} variante="lateral" />
        {user.role === "patient" && (
          <Link href="/patient/saisie" className="btn btn-blanc">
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
        <BandeAurore />
        <header className="barre-haut">
          <Marque href={accueil} clair />
          <Link href="/notifications" className="cloche" aria-label={`Notifications${badges.notifs ? `, ${badges.notifs} non lues` : ""}`}>
            <Icone n="bell" size={24} />
            {badges.notifs > 0 && <span className="pastille">{badges.notifs > 9 ? "9+" : badges.notifs}</span>}
          </Link>
        </header>
        <main className="app-main">{children}</main>
      </div>
      <Nav role={user.role} badges={badges} variante="onglets" />
    </div>
  );
}
