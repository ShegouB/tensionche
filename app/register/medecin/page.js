import Link from "next/link";
import Messages from "@/components/Messages.js";
import { inscrireMedecin } from "../../actions.js";

export const metadata = { title: "Créer un compte médecin — TensioSuivi" };

export default function InscriptionMedecin({ searchParams }) {
  return (
    <section className="carte" style={{ maxWidth: 560, margin: "0 auto" }}>
      <h1>Créer mon compte médecin</h1>
      <Messages searchParams={searchParams} />
      <form action={inscrireMedecin}>
        <div className="ligne-champs" style={{ gridTemplateColumns: "1fr 1fr" }}>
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
        <button className="btn btn-bloc" type="submit">Créer mon compte</button>
      </form>
      <p className="aide">Déjà inscrit ? <Link href="/login">Se connecter</Link></p>
    </section>
  );
}
