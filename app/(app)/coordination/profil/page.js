import { requireRole } from "@/lib/auth.js";
import { initiales } from "@/lib/dates.js";
import { deconnexion } from "@/app/actions.js";
import InstallLigne from "@/components/InstallLigne.js";
import Icone from "@/components/Icone.js";
import EditionProfil from "@/components/EditionProfil.js";
import Messages from "@/components/Messages.js";

export const metadata = { title: "Mon profil" };
export const dynamic = "force-dynamic";

export default async function ProfilCoordinateur({ searchParams }) {
  const user = await requireRole("coordinateur");
  return (
    <>
      <div className="profil-tete">
        <span className="av av-bleu av-grand">{initiales(user.prenom, user.nom)}</span>
        <div><h1>{user.prenom} {user.nom}</h1><span>Coordinateur</span></div>
      </div>
      <Messages searchParams={searchParams} />
      <EditionProfil user={user} />
      <section className="carte">
        <p className="doux">Vous voyez l'état de suivi de tous les patients et vous enregistrez les relances. Vous n'avez pas accès aux antécédents, traitements, bilans ni aux valeurs de tension : seul le médecin référent les consulte.</p>
      </section>
      <InstallLigne />
      <form action={deconnexion}>
        <button type="submit" className="btn btn-sortie btn-bloc"><Icone n="out" size={20} /> Se déconnecter</button>
      </form>
    </>
  );
}
