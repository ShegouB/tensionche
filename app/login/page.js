import Link from "next/link";
import BoutonEnvoi from "@/components/BoutonEnvoi.js";
import Messages from "@/components/Messages.js";
import Marque from "@/components/Marque.js";
import Icone from "@/components/Icone.js";
import { connexion } from "../actions.js";

export const metadata = { title: "Connexion" };

export default function Login({ searchParams }) {
  const role = ["medecin", "coordinateur"].includes(searchParams?.role) ? searchParams.role : "patient";
  const medecin = role === "medecin";
  return (
    <div className="duo">
      <aside className="duo-marque">
        <Marque clair />
        <h2>Votre tension, votre médecin, un seul endroit.</h2>
        <ul>
          <li><Icone n="check" size={20} /> Saisie rapide, matin et soir</li>
          <li><Icone n="check" size={20} /> Courbes et conseils de votre médecin</li>
          <li><Icone n="check" size={20} /> Données protégées, accès limité</li>
        </ul>
      </aside>
      <section className="duo-form">
        <div className="duo-contenu">
          <Link href="/" className="btn-retour" aria-label="Retour à l'accueil"><Icone n="back" size={20} /></Link>
          <h1>Bon retour</h1>
          <p className="sous-titre">Connectez-vous pour retrouver votre suivi.</p>
          <div className="tuiles-role" role="group" aria-label="Type de compte">
            {[["patient", "Patient", "Mon suivi", "user", "/login"], ["medecin", "Médecin", "Mes patients", "ppl", "/login?role=medecin"], ["coordinateur", "Coordinateur", "Relances", "phone", "/login?role=coordinateur"]].map(([k, l, sous, ic, href]) => (
              <Link key={k} href={href} className={role === k ? "on" : ""} aria-current={role === k ? "true" : undefined}>
                <Icone n={ic} size={28} plein={role === k} />
                <b>{l}</b><small>{sous}</small>
              </Link>
            ))}
          </div>
          <Messages searchParams={searchParams} />
          <form action={connexion}>
            <label htmlFor="identifiant">Identifiant</label>
            <input id="identifiant" name="identifiant" type="text" autoComplete="username" autoCapitalize="none" required placeholder="votre.identifiant" />
            <label htmlFor="mdp">Mot de passe</label>
            <input id="mdp" name="mdp" type="password" autoComplete="current-password" required />
            <BoutonEnvoi attente="Connexion…" style={{ marginTop: 24 }}>Se connecter</BoutonEnvoi>
          </form>
          <p className="lien-bas">
            Nouveau ? <Link href={role === "medecin" ? "/register/medecin" : role === "coordinateur" ? "/register/coordinateur" : "/register"}>Créer mon compte{role === "medecin" ? " médecin" : role === "coordinateur" ? " coordinateur" : ""}</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
