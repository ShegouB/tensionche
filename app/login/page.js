import Link from "next/link";
import BoutonEnvoi from "@/components/BoutonEnvoi.js";
import Messages from "@/components/Messages.js";
import AuthCadre from "@/components/AuthCadre.js";
import { connexion } from "../actions.js";

export const metadata = { title: "Connexion" };

// Une seule connexion pour tous : chacun est dirigé vers son espace selon son rôle.
export default function Login({ searchParams }) {
  return (
    <AuthCadre mode="connexion">
      <h1>Connexion</h1>
      <Messages searchParams={searchParams} />
      <form action={connexion}>
        <label htmlFor="identifiant">Identifiant</label>
        <input id="identifiant" name="identifiant" type="text" autoComplete="username" autoCapitalize="none" required placeholder="votre.identifiant" />
        <label htmlFor="mdp">Mot de passe</label>
        <input id="mdp" name="mdp" type="password" autoComplete="current-password" required />
        <BoutonEnvoi attente="Connexion…" style={{ marginTop: 24 }}>Se connecter</BoutonEnvoi>
      </form>
      <p className="lien-bas">Nouveau ? <Link href="/register">Créer mon compte</Link></p>
      <p className="lien-bas lien-bas-discret">Vous êtes médecin ? <Link href="/register/medecin">Créer un compte médecin</Link></p>
    </AuthCadre>
  );
}
