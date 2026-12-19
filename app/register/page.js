import Link from "next/link";
import Messages from "@/components/Messages.js";
import { query } from "@/lib/db.js";
import { inscrirePatient } from "../actions.js";

export const metadata = { title: "Créer un compte patient — TensioSuivi" };
export const dynamic = "force-dynamic";

export default async function InscriptionPatient({ searchParams }) {
  const r = await query("SELECT id, prenom, nom FROM utilisateur WHERE role = 'medecin' ORDER BY nom, prenom");
  const medecins = r.rows;

  return (
    <section className="carte" style={{ maxWidth: 560, margin: "0 auto" }}>
      <h1>Créer mon compte patient</h1>
      <Messages searchParams={searchParams} />
      {medecins.length === 0 ? (
        <div className="alerte alerte-info">
          Aucun médecin n'est encore inscrit sur la plateforme. Demandez à votre médecin de créer son compte d'abord.
        </div>
      ) : (
        <form action={inscrirePatient}>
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

          <label htmlFor="identifiant">Identifiant de connexion <span className="champ-aide">(à choisir vous-même, sans espace)</span></label>
          <input id="identifiant" name="identifiant" type="text" autoCapitalize="none" autoComplete="username" required pattern="[A-Za-z0-9._-]{3,30}" />

          <label htmlFor="mdp">Mot de passe <span className="champ-aide">(8 caractères minimum)</span></label>
          <input id="mdp" name="mdp" type="password" autoComplete="new-password" required minLength={8} />
          <label htmlFor="mdp2">Confirmer le mot de passe</label>
          <input id="mdp2" name="mdp2" type="password" autoComplete="new-password" required minLength={8} />

          <label htmlFor="medecin_id">Mon médecin traitant</label>
          <select id="medecin_id" name="medecin_id" required defaultValue="">
            <option value="" disabled>Choisir dans la liste</option>
            {medecins.map((m) => (
              <option key={m.id} value={m.id}>Dr {m.prenom} {m.nom}</option>
            ))}
          </select>

          <label htmlFor="date_naissance">Date de naissance <span className="champ-aide">(facultatif)</span></label>
          <input id="date_naissance" name="date_naissance" type="date" />
          <label htmlFor="antecedents">Antécédents médicaux <span className="champ-aide">(facultatif)</span></label>
          <textarea id="antecedents" name="antecedents" maxLength={2000} />
          <label htmlFor="traitements">Traitements habituels <span className="champ-aide">(facultatif)</span></label>
          <textarea id="traitements" name="traitements" maxLength={2000} />

          <label className="case" htmlFor="consentement">
            <input id="consentement" name="consentement" type="checkbox" required />
            <span>
              J'accepte que mes mesures et les informations ci-dessus soient enregistrées et consultées par mon médecin
              traitant pour assurer mon suivi.
            </span>
          </label>
          <button className="btn btn-bloc" type="submit">Créer mon compte</button>
        </form>
      )}
      <p className="aide">Déjà inscrit ? <Link href="/login">Se connecter</Link></p>
    </section>
  );
}
