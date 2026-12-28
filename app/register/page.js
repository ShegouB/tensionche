import Link from "next/link";
import BoutonEnvoi from "@/components/BoutonEnvoi.js";
import Icone from "@/components/Icone.js";
import { initiales } from "@/lib/dates.js";
import Messages from "@/components/Messages.js";
import { query } from "@/lib/db.js";
import Etapes from "@/components/Etapes.js";
import AuthCadre from "@/components/AuthCadre.js";
import { inscrirePatient } from "../actions.js";

export const metadata = { title: "Créer un compte patient" };
export const dynamic = "force-dynamic";

export default async function InscriptionPatient({ searchParams }) {
  const r = await query("SELECT id, prenom, nom FROM utilisateur WHERE role = 'medecin' ORDER BY nom, prenom");
  const medecins = r.rows;

  return (
    <AuthCadre mode="inscription" titre="Créer mon compte" sousTitre="Patient · quelques informations suffisent.">
      <Messages searchParams={searchParams} />
      {medecins.length === 0 ? (
        <div className="alerte alerte-info">
          Aucun médecin n'est encore inscrit sur la plateforme. Demandez à votre médecin de créer son compte d'abord.
        </div>
      ) : (
        <form action={inscrirePatient}>
          <Etapes labels={["Compte", "Médecin", "Santé"]}>
          <div>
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

          <div className="deux-large">
            <div>
              <label htmlFor="identifiant">Identifiant <span className="champ-aide">(sans espace)</span></label>
              <input id="identifiant" name="identifiant" type="text" autoCapitalize="none" autoComplete="username" required pattern="[A-Za-z0-9._-]{3,30}" />
            </div>
            <div>
              <label htmlFor="email">Adresse e-mail <span className="champ-aide">(facultative, pour vos rappels)</span></label>
              <input id="email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={120} />
            </div>
          </div>
          <div className="deux-large">
            <div>
              <label htmlFor="mdp">Mot de passe <span className="champ-aide">(8 caractères minimum)</span></label>
              <input id="mdp" name="mdp" type="password" autoComplete="new-password" required minLength={8} />
            </div>
            <div>
              <label htmlFor="mdp2">Confirmer le mot de passe</label>
              <input id="mdp2" name="mdp2" type="password" autoComplete="new-password" required minLength={8} />
            </div>
          </div>

          </div>
          <div>
          <div className="titre-section">Mon médecin traitant</div>
          <div className="choix-liste" role="radiogroup" aria-label="Mon médecin traitant">
            {medecins.map((m) => (
              <label className="choix" key={m.id}>
                <input type="radio" name="medecin_id" value={m.id} required />
                <span className="av">{initiales(m.prenom, m.nom)}</span>
                <span className="choix-nom">Dr {m.prenom} {m.nom}</span>
                <span className="coche"><Icone n="check" size={16} w={3} /></span>
              </label>
            ))}
          </div>

          </div>
          <div>
          <label htmlFor="date_naissance">Date de naissance <span className="champ-aide">(facultatif)</span></label>
          <input id="date_naissance" name="date_naissance" type="date" />
          <div className="deux-large">
            <div>
              <label htmlFor="antecedents">Antécédents médicaux <span className="champ-aide">(facultatif)</span></label>
              <textarea id="antecedents" name="antecedents" maxLength={2000} />
            </div>
            <div>
              <label htmlFor="traitements">Traitements habituels <span className="champ-aide">(facultatif)</span></label>
              <textarea id="traitements" name="traitements" maxLength={2000} />
            </div>
          </div>

          <label className="case" htmlFor="consentement">
            <input id="consentement" name="consentement" type="checkbox" required />
            <span>
              J'accepte que mes mesures et les informations ci-dessus soient enregistrées et consultées par mon médecin
              traitant pour assurer mon suivi.
            </span>
          </label>
          <BoutonEnvoi attente="Création du compte…" style={{ marginTop: 20 }}>Créer mon compte</BoutonEnvoi>
          </div>
          </Etapes>
        </form>
      )}
      <p className="lien-bas">Déjà inscrit ? <Link href="/login">Se connecter</Link></p>
    </AuthCadre>
  );
}
