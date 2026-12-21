import { requireRole } from "@/lib/auth.js";
import { initiales } from "@/lib/dates.js";
import { deconnexion } from "@/app/actions.js";
import InstallLigne from "@/components/InstallLigne.js";
import Icone from "@/components/Icone.js";
import EditionProfil from "@/components/EditionProfil.js";
import Messages from "@/components/Messages.js";

export const metadata = { title: "Mon profil" };
export const dynamic = "force-dynamic";

export default async function ProfilAdmin({ searchParams }) {
  const user = await requireRole("admin");
  return (
    <>
      <div className="profil-tete">
        <span className="av av-bleu av-grand">{initiales(user.prenom, user.nom)}</span>
        <div><h1>{user.prenom} {user.nom}</h1><span>Administrateur</span></div>
      </div>
      <Messages searchParams={searchParams} />
      <EditionProfil user={user} />
      <section className="carte">
        <p className="doux">Vous gérez les comptes et le médecin référent des patients. Vous n'avez accès à aucune donnée de santé.</p>
      </section>
      <InstallLigne />
      <form action={deconnexion}>
        <button type="submit" className="btn btn-sortie btn-bloc"><Icone n="out" size={20} /> Se déconnecter</button>
      </form>
    </>
  );
}
