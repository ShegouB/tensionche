import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth.js";
import Marque from "@/components/Marque.js";
import Icone from "@/components/Icone.js";
import NavSite from "@/components/NavSite.js";
import TelVivant from "@/components/TelVivant.js";
import ListeTri from "@/components/ListeTri.js";
import Simulateur from "@/components/Simulateur.js";
import Reveal from "@/components/Reveal.js";

export default async function Accueil() {
  const user = await getSession();
  if (user) redirect(user.role === "medecin" ? "/medecin" : "/patient");

  return (
    <>
      {/* Version site (navigateur, grand écran) */}
      <div className="vue-site">
        <Reveal />
        <NavSite />
        <header className="hero">
          <div className="site-conteneur">
            <div className="hero-grille">
              <div>
                <span className="pastille-info anim" style={{ "--d": "0ms" }}>Suivi de la tension à distance</span>
                <h1 className="anim" style={{ "--d": "80ms" }}>Votre tension, suivie de près.<em>Même entre deux consultations.</em></h1>
                <p className="chapeau anim" style={{ "--d": "180ms" }}>
                  Mesurez chez vous, saisissez en quelques secondes. Votre médecin voit l'évolution et réagit vite quand une mesure l'exige.
                </p>
                <div className="btns anim" style={{ "--d": "280ms" }}>
                  <Link href="/register" className="btn btn-plein btn-grand">Créer mon compte patient <Icone n="arrow" size={20} /></Link>
                  <Link href="/register/medecin" className="btn btn-contour btn-grand">Je suis médecin</Link>
                </div>
                <div className="atouts anim" style={{ "--d": "380ms" }}>
                  <span><Icone n="check" size={18} /> Rappels matin et soir</span>
                  <span><Icone n="check" size={18} /> Alerte au médecin si besoin</span>
                  <span><Icone n="check" size={18} /> S'installe sur le téléphone</span>
                </div>
              </div>
              <TelVivant />
            </div>
          </div>
        </header>

        <section className="site-section blanc" id="comment">
          <div className="site-conteneur">
            <div className="sur-titre">Comment ça marche</div>
            <h2 className="rev" data-reveal>Trois gestes simples, un suivi continu</h2>
            <div className="etapes" data-reveal>
              <div className="etape rev" style={{ "--i": 0 }}><span className="ico"><Icone n="pulse" size={26} /></span><small>ÉTAPE 1</small><h3>Je mesure et je saisis</h3><p>Mesurez au repos, puis saisissez la tension, le pouls et la prise de votre traitement.</p></div>
              <div className="etape rev" style={{ "--i": 1 }}><span className="ico"><Icone n="hist" size={26} /></span><small>ÉTAPE 2</small><h3>Je comprends où j'en suis</h3><p>Vert, orange ou rouge : un message clair vous dit quoi faire. Votre courbe montre la tendance.</p></div>
              <div className="etape rev" style={{ "--i": 2 }}><span className="ico"><Icone n="msg" size={26} /></span><small>ÉTAPE 3</small><h3>Mon médecin agit</h3><p>Il repère d'abord les patients qui ont besoin d'une action, vous envoie des conseils et ajuste ses seuils d'alerte.</p></div>
            </div>
          </div>
        </section>

        <section className="site-section" id="essai">
          <div className="site-conteneur moitie">
            <div data-reveal className="rev">
              <div className="sur-titre">Essayez par vous-même</div>
              <h2>Que dirait l'application pour votre mesure ?</h2>
              <p className="doux" style={{ marginTop: 14 }}>
                Entrez une tension et voyez tout de suite le message que recevrait un patient : dans la cible, un peu élevée, ou très élevée.
              </p>
            </div>
            <div data-reveal className="rev" style={{ "--i": 1 }}><Simulateur /></div>
          </div>
        </section>

        <section className="site-section" id="patients">
          <div className="site-conteneur moitie">
            <div>
              <div className="sur-titre">Pour les patients</div>
              <h2>Un suivi qui vous encourage, pas qui vous juge</h2>
              <div className="liste-ico" data-reveal>
                <div className="rev" style={{ "--i": 0 }}><span className="ico"><Icone n="clock" size={22} /></span><p><b>Rappels de mesure</b><span>Fini les oublis : l'application vous prévient quand la mesure du jour manque.</span></p></div>
                <div className="rev" style={{ "--i": 1 }}><span className="ico"><Icone n="hist" size={22} /></span><p><b>Ma courbe, mon historique</b><span>Systole, diastole et prise du traitement, toujours à portée de main.</span></p></div>
                <div className="rev" style={{ "--i": 2 }}><span className="ico"><Icone n="msg" size={22} /></span><p><b>Les conseils de mon médecin</b><span>Des recommandations personnalisées, entre deux consultations.</span></p></div>
              </div>
            </div>
            <div className="panneau-bleu" data-reveal>
              <small>Ce que vous voyez après chaque mesure</small>
              <div className="retour-ex rev" style={{ "--i": 1 }}><i style={{ background: "#16a34a" }} /><p><b>Tension dans la cible</b><span>Bravo, continuez ainsi.</span></p></div>
              <div className="retour-ex rev" style={{ "--i": 2 }}><i style={{ background: "#d97706" }} /><p><b>Un peu élevée</b><span>Reposez-vous cinq minutes puis refaites la mesure.</span></p></div>
              <div className="retour-ex rev" style={{ "--i": 3 }}><i style={{ background: "#dc2626" }} /><p><b>Très élevée ou symptômes</b><span>Votre médecin est alerté. Contactez-le sans attendre.</span></p></div>
            </div>
          </div>
        </section>

        <section className="site-section blanc" id="medecins">
          <div className="site-conteneur moitie">
            <ListeTri />
            <div>
              <div className="sur-titre">Pour les médecins</div>
              <h2>Voyez d'abord ceux qui ont besoin de vous</h2>
              <p className="doux" style={{ marginTop: 14 }}>
                Vos patients sont classés par priorité. Vous jugez la tendance sur la courbe, pas sur une mesure isolée, et vous fixez les seuils d'alerte patient par patient.
              </p>
              <Link href="/register/medecin" className="btn btn-plein" style={{ marginTop: 22 }}>Créer mon espace médecin</Link>
            </div>
          </div>
        </section>

        <section className="site-section blanc" id="faq">
          <div className="site-conteneur faq-colonne">
            <div className="sur-titre">Questions fréquentes</div>
            <h2>Vous vous demandez peut-être…</h2>
            <div className="faq" data-reveal>
              <details><summary>Mes données de santé sont-elles protégées ?</summary><p>Votre dossier n'est visible que par vous et par le médecin que vous choisissez à l'inscription. Les échanges sont chiffrés et les mots de passe ne sont jamais stockés en clair.</p></details>
              <details><summary>Faut-il un appareil particulier ?</summary><p>Un tensiomètre de bras, comme celui que vous utilisez déjà. L'application sert à saisir et suivre vos mesures, elle ne mesure rien elle-même.</p></details>
              <details><summary>Que se passe-t-il si ma tension est très élevée ?</summary><p>Vous voyez un message clair et votre médecin voit l'alerte en tête de sa liste. En cas de malaise, contactez un médecin ou les urgences : l'application ne remplace pas un avis médical.</p></details>
              <details><summary>Puis-je l'installer sur mon téléphone ?</summary><p>Oui. Elle s'installe depuis le navigateur, sans passer par une boutique d'applications, et s'ouvre ensuite comme une application.</p></details>
              <details><summary>Qui peut créer un compte médecin ?</summary><p>Le compte médecin demande un code d'invitation remis par l'équipe du projet.</p></details>
            </div>
          </div>
        </section>

        <section className="bande-nuit" id="confidentialite">
          <div className="site-conteneur">
            <div className="sur-titre" style={{ color: "#8ec5f5" }}>Confidentialité</div>
            <h2>Vos données de santé restent entre vous et votre médecin</h2>
            <div className="trois" data-reveal>
              <div className="rev" style={{ "--i": 0 }}><Icone n="check" size={26} /><b>Consentement explicite</b><span>Vous acceptez clairement l'usage de vos données avant de commencer.</span></div>
              <div className="rev" style={{ "--i": 1 }}><Icone n="shield" size={26} /><b>Accès limité</b><span>Seul votre médecin référent consulte votre dossier.</span></div>
              <div className="rev" style={{ "--i": 2 }}><Icone n="lock" size={26} /><b>Connexion chiffrée</b><span>Mots de passe protégés et échanges sécurisés.</span></div>
            </div>
          </div>
        </section>

        <section className="site-section cta-final">
          <div className="site-conteneur" data-reveal>
            <h2>Prêt à suivre votre tension sereinement ?</h2>
            <div className="btns">
              <Link href="/register" className="btn btn-plein btn-grand">Créer mon compte patient</Link>
              <Link href="/register/medecin" className="btn btn-contour btn-grand">Je suis médecin</Link>
            </div>
          </div>
        </section>
        <footer className="pied-site">
          <div className="site-conteneur">
            TensionTché aide au suivi mais ne remplace pas un avis médical. En cas de symptômes ou de malaise, contactez immédiatement un médecin ou les urgences.
          </div>
        </footer>
      </div>

      {/* Version application (mobile et application installée) */}
      <div className="vue-app">
        <div className="bienvenue">
          <Marque clair />
          <div className="centre">
            <div className="rond" aria-hidden="true">
              <div className="interieur"><small>Ma tension</small><b>128/82</b><span className="badge badge-vert">Dans la cible</span></div>
              <span className="croix"><svg width="30" height="30" viewBox="0 0 24 24" fill="#fff"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg></span>
            </div>
          </div>
          <h1>Ma tension, suivie de près avec mon médecin.</h1>
          <p>Mesurez, regardez votre courbe et recevez les conseils de votre médecin.</p>
          <Link href="/register" className="btn btn-blanc btn-grand btn-bloc">Créer mon compte</Link>
          <Link href="/login" className="btn btn-fantome btn-grand btn-bloc">J'ai déjà un compte</Link>
          <div className="petit"><Link href="/login?role=medecin">Je suis médecin · Espace professionnel</Link></div>
        </div>
      </div>
    </>
  );
}
