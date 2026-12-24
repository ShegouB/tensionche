import Link from "next/link";
import { getSession } from "@/lib/auth.js";
import { redirect } from "next/navigation";
import { query } from "@/lib/db.js";
import { dateRelative } from "@/lib/dates.js";
import Icone from "@/components/Icone.js";
import ActiverNotifications from "@/components/ActiverNotifications.js";
import { pushConfigure } from "@/lib/notifier.js";
import Messages from "@/components/Messages.js";
import BoutonEnvoi from "@/components/BoutonEnvoi.js";
import { testerNotification } from "@/app/actions.js";

export const metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";

const ICONES = { alerte: "bell", mesure: "pulse", conseil: "msg", oubli: "hist" };

export default async function Notifications({ searchParams }) {
  const user = await getSession();
  if (!user) redirect("/login");
  const r = await query("SELECT * FROM notification WHERE utilisateur_id = $1 ORDER BY cree_le DESC LIMIT 60", [user.id]);
  const liste = r.rows;
  if (liste.some((n) => !n.lue)) {
    await query("UPDATE notification SET lue = TRUE WHERE utilisateur_id = $1 AND NOT lue", [user.id]);
  }
  return (
    <>
      <div className="entete-page"><div className="texte"><h1>Notifications</h1></div></div>
      <Messages searchParams={searchParams} />
      {pushConfigure() && (
        <section className="carte">
          <h2 style={{ marginBottom: 8 }}>Sur cet appareil</h2>
          <ActiverNotifications clePublique={process.env.VAPID_PUBLIC_KEY} />
          <form action={testerNotification} style={{ marginTop: 12 }}>
            <BoutonEnvoi attente="Envoi…" className="btn btn-contour">Envoyer une notification test</BoutonEnvoi>
          </form>
        </section>
      )}
      {liste.length === 0 ? (
        <p className="carte vide">Aucune notification pour le moment.</p>
      ) : (
        <div className="liste-notifs">
          {liste.map((n) => {
            const corps = (
              <>
                <span className={`notif-ico ${n.type}`}><Icone n={ICONES[n.type] || "bell"} size={20} /></span>
                <span className="notif-txt">
                  <b>{n.titre}</b>
                  {n.texte && <span>{n.texte}</span>}
                  <small>{dateRelative(n.cree_le)}</small>
                </span>
                {!n.lue && <i className="notif-point" aria-label="Non lue" />}
              </>
            );
            return n.lien ? (
              <Link key={n.id} href={n.lien} className="notif">{corps}</Link>
            ) : (
              <div key={n.id} className="notif">{corps}</div>
            );
          })}
        </div>
      )}
    </>
  );
}
