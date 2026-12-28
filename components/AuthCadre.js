import Link from "next/link";
import Marque from "./Marque.js";
import Icone from "./Icone.js";

// Cadre commun de la connexion et de l'inscription : cartouche bleu en haut, feuille blanche dessous.
// Sur ordinateur : cartouche à gauche, formulaire à droite.
// mode « connexion » : slogan et points forts ; mode « inscription » : titre de la page et bouton retour.
export default function AuthCadre({ mode = "connexion", titre = "", sousTitre = "", children }) {
  const inscription = mode === "inscription";
  return (
    <div className="auth-b">
      <header className="auth-tete">
        <div className="auth-haut">
          <Marque clair />
          {inscription && (
            <Link href="/" className="auth-retour" aria-label="Retour à l'accueil"><Icone n="back" size={20} /></Link>
          )}
        </div>
        <div className="auth-texte">
          {inscription ? (
            <>
              <h1>{titre}</h1>
              <p>{sousTitre}</p>
            </>
          ) : (
            <>
              <p className="auth-slogan">Votre tension,<br />suivie avec<br />votre médecin.</p>
              <svg className="auth-pouls" viewBox="0 0 334 40" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M0 22 H120 L136 4 L156 36 L172 22 H334" /></svg>
              <ul className="auth-points">
                <li><Icone n="check" size={20} /> Saisie rapide, matin et soir</li>
                <li><Icone n="check" size={20} /> Courbes et conseils de votre médecin</li>
                <li><Icone n="check" size={20} /> Données protégées, accès limité</li>
              </ul>
            </>
          )}
        </div>
      </header>
      <main className="auth-feuille">
        <div className="auth-contenu">{children}</div>
      </main>
    </div>
  );
}
