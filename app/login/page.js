import Link from "next/link";
import Messages from "@/components/Messages.js";
import { connexion } from "../actions.js";

export const metadata = { title: "Connexion — TensioSuivi" };

export default function Login({ searchParams }) {
  return (
    <section className="carte" style={{ maxWidth: 440, margin: "0 auto" }}>
      <h1>Connexion</h1>
      <Messages searchParams={searchParams} />
      <form action={connexion}>
        <label htmlFor="identifiant">Identifiant</label>
        <input id="identifiant" name="identifiant" type="text" autoComplete="username" autoCapitalize="none" required />
        <label htmlFor="mdp">Mot de passe</label>
        <input id="mdp" name="mdp" type="password" autoComplete="current-password" required />
        <button className="btn btn-bloc" type="submit">Se connecter</button>
      </form>
      <p className="aide">
        Pas encore de compte ? <Link href="/register">Patient</Link> · <Link href="/register/medecin">Médecin</Link>
      </p>
    </section>
  );
}
