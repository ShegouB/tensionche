import Link from "next/link";
import Marque from "./Marque.js";
import Icone from "./Icone.js";

// Cadre commun de la connexion et de l'inscription : cartouche bleu en haut, feuille blanche dessous.
// Sur ordinateur : cartouche à gauche, formulaire à droite.
// mode « connexion » : slogan et points forts ; mode « inscription » : titre de la page et bouton retour.
export default function AuthCadre({ mode = "connexion", titre = "", sousTitre = "", children }) {
  const inscription = mode === "inscription";
  return (
    <div className={`auth-b${inscription ? " auth-b-inscription" : ""}`}>
      <svg className="auth-onde" viewBox="0 0 1440 260" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M0 130 H360 L400 130 L430 60 L470 210 L510 130 H700 L740 130 L770 20 L820 240 L860 130 H1100 L1140 130 L1170 80 L1200 180 L1230 130 H1440" /></svg>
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
              <p className="auth-slogan">Votre tension,<br />{" "}suivie avec<br />{" "}votre médecin.</p>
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
