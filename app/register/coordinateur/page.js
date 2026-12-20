import Link from "next/link";
import BoutonEnvoi from "@/components/BoutonEnvoi.js";
import Icone from "@/components/Icone.js";
import Messages from "@/components/Messages.js";
import { inscrireCoordinateur } from "../../actions.js";

export const metadata = { title: "Créer un compte coordinateur" };

export default function InscriptionCoordinateur({ searchParams }) {
  return (
    <section className="page-form">
      <Link href="/" className="btn-retour" aria-label="Retour"><Icone n="back" size={20} /></Link>
      <h1>Créer mon compte</h1>
      <p className="doux">Coordinateur · un code d'invitation est nécessaire.</p>
      <Messages searchParams={searchParams} />
      <form action={inscrireCoordinateur}>
        <div className="deux">
          <div>
            <label htmlFor="prenom">Prénom</label>
            <input id="prenom" name="prenom" type="text" autoComplete="given-name" required maxLength={60} />
          </div>
          <div>
            <label htmlFor="nom">Nom</label>
            <input id="nom" name="nom" type="text" autoComplete="family-name" required maxLength={60} />
          </div>
        </div>
        <label htmlFor="identifiant">Identifiant de connexion <span className="champ-aide">(sans espace)</span></label>
        <input id="identifiant" name="identifiant" type="text" autoCapitalize="none" autoComplete="username" required pattern="[A-Za-z0-9._-]{3,30}" />
        <label htmlFor="mdp">Mot de passe <span className="champ-aide">(8 caractères minimum)</span></label>
        <input id="mdp" name="mdp" type="password" autoComplete="new-password" required minLength={8} />
        <label htmlFor="mdp2">Confirmer le mot de passe</label>
        <input id="mdp2" name="mdp2" type="password" autoComplete="new-password" required minLength={8} />
        <label htmlFor="code">Code d'invitation <span className="champ-aide">(remis par l'équipe du projet)</span></label>
        <input id="code" name="code" type="password" autoComplete="off" required />
        <BoutonEnvoi attente="Création du compte…" style={{ marginTop: 20 }}>Créer mon compte</BoutonEnvoi>
      </form>
      <p className="lien-bas">Déjà inscrit ? <Link href="/login">Se connecter</Link></p>
    </section>
  );
}
