import { modifierIdentite, changerMotDePasse } from "@/app/actions.js";

// Formulaires communs à tous les profils : nom et mot de passe.
export default function EditionProfil({ user }) {
  return (
    <>
      <section className="carte">
        <h2 style={{ marginBottom: 12 }}>Mes informations</h2>
        <form action={modifierIdentite}>
          <div className="deux">
            <div><label htmlFor="prenom">Prénom</label><input id="prenom" name="prenom" type="text" defaultValue={user.prenom} maxLength={60} required autoComplete="given-name" /></div>
            <div><label htmlFor="nom">Nom</label><input id="nom" name="nom" type="text" defaultValue={user.nom} maxLength={60} required autoComplete="family-name" /></div>
          </div>
          <label htmlFor="email" style={{ marginTop: 12 }}>Adresse e-mail <span className="champ-aide">(facultative)</span></label>
          <input id="email" name="email" type="email" defaultValue={user.email || ""} maxLength={120} autoComplete="email" inputMode="email" />
          <button type="submit" className="btn btn-contour btn-bloc" style={{ marginTop: 14 }}>Enregistrer</button>
        </form>
      </section>
      <section className="carte">
        <h2 style={{ marginBottom: 12 }}>Mot de passe</h2>
        <form action={changerMotDePasse} style={{ display: "grid", gap: 12 }}>
          <div><label htmlFor="mdp_actuel">Mot de passe actuel</label><input id="mdp_actuel" name="mdp_actuel" type="password" autoComplete="current-password" required /></div>
          <div className="deux">
            <div><label htmlFor="mdp_nouveau">Nouveau (8 caractères minimum)</label><input id="mdp_nouveau" name="mdp_nouveau" type="password" autoComplete="new-password" minLength={8} required /></div>
            <div><label htmlFor="mdp_confirmation">Confirmer</label><input id="mdp_confirmation" name="mdp_confirmation" type="password" autoComplete="new-password" minLength={8} required /></div>
          </div>
          <button type="submit" className="btn btn-contour btn-bloc">Changer le mot de passe</button>
        </form>
      </section>
    </>
  );
}
