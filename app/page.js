import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, accueilDe } from "@/lib/auth.js";
import Marque from "@/components/Marque.js";
import Icone from "@/components/Icone.js";
import NavSite from "@/components/NavSite.js";
import TelVivant from "@/components/TelVivant.js";
import ListeTri from "@/components/ListeTri.js";
import Verificateur from "@/components/Verificateur.js";
import AccueilMobile from "@/components/AccueilMobile.js";
import Reveal from "@/components/Reveal.js";
import { IlluMesure, IlluComprendre, IlluMedecin, EcgFond } from "@/components/Illus.js";

const CONSEILS_MESURE = [
  ["5 min", "de repos", "Assis, le dos soutenu, sans parler."],
  ["30 min", "sans café ni tabac", "Avant la mesure, rien d'excitant."],
  ["2 mesures", "à 1 minute d'intervalle", "On les note toutes les deux."],
  ["Bras", "à hauteur du cœur", "Posé sur une table, détendu."],
  ["Brassard", "à la bonne taille", "Adapté au tour de bras."],
  ["Matin & soir", "mêmes horaires", "Comme votre médecin l'a prescrit."],
];

const EQUIPE = [
  ["HD", "Dr Harold K. Didagbe", "Médecin"],
  ["SA", "Mme Stella M. Aguemon", "Développement"],
  ["GA", "M. Gildas Ahouandjinou", "Développement"],
  ["BD", "M. Boris Djagou", "Design UX / UI"],
];

const PHASES = [
  { n: "1", t: "Cadrage", d: "Règles d'alerte, données collectées, maquettes, consentement.", etat: "fait", e: "Maquettes faites" },
  { n: "2", t: "Plateforme", d: "Espaces patient et médecin, alertes, sécurité, rappels.", etat: "cours", e: "MVP en ligne" },
  { n: "3", t: "Pilote", d: "20 à 30 patients volontaires, 8 à 12 semaines, avec un cardiologue.", etat: "venir", e: "À venir" },
  { n: "4", t: "Mesure automatique", d: "Tensiomètre validé en Bluetooth, import et contrôle de cohérence.", etat: "venir", e: "À venir" },
];

export default async function Accueil() {
  const user = await getSession();
  if (user) redirect(accueilDe(user.role));

  return (
    <>
      {/* Version site (navigateur, grand écran) */}
      <div className="vue-site">
        <Reveal />
        <NavSite />

        {/* 1. Héros */}
        <header className="s-hero">
          <EcgFond />
          <div className="site-conteneur">
            <div className="hero-grille">
              <div>
                <span className="s-pastille anim" style={{ "--d": "0ms" }}>Programme MedIA · Médecine et IA</span>
                <h1 className="anim" style={{ "--d": "80ms" }}>Ma tension, suivie de près.<em>Même entre deux consultations.</em></h1>
                <p className="chapeau anim" style={{ "--d": "180ms" }}>
                  TensionTché relie le patient hypertendu à son médecin : le patient mesure chez lui et saisit en quelques secondes, le médecin voit d'abord ceux qui ont besoin d'une action.
                </p>
                <div className="btns anim" style={{ "--d": "280ms" }}>
                  <Link href="/register" className="btn btn-blanc btn-grand">Créer mon compte patient <Icone n="arrow" size={20} /></Link>
                  <Link href="/verifier" className="btn btn-fantome btn-grand">Vérifier ma tension</Link>
                </div>
                <p className="hero-note anim" style={{ "--d": "360ms" }}>
                  <Icone n="check" size={16} w={3} /> Sans compte, en 10 secondes, même hors connexion.
                  <Link href="/register/medecin" className="s-lien-clair">Je suis médecin <Icone n="arrow" size={16} /></Link>
                </p>
              </div>
              <TelVivant />
            </div>
          </div>
        </header>

        <section className="s-atouts" aria-label="Points clés">
          <div className="site-conteneur s-atouts-ligne">
            <div><span><Icone n="shield" size={20} /></span>Recommandations ESC 2024</div>
            <div><span><Icone n="gauge" size={20} /></span>Vérification même hors ligne</div>
            <div><span><Icone n="phone" size={20} /></span>Installable sur téléphone</div>
            <div><span><Icone n="heart" size={20} /></span>Suivi par votre médecin</div>
          </div>
        </section>

        {/* 2. Crédibilité */}
        <section className="s-credit" aria-label="Cadre du projet">
          <div className="site-conteneur s-credit-ligne">
            <p>Projet réalisé dans le cadre de la finalisation du programme <b>MedIA</b>, organisé par Bénin Excellence grâce à la Fondation Vallet, en collaboration avec Africa50, en partenariat avec la Faculté des Sciences de la Santé de Cotonou.</p>
            <ul className="s-logos">
              <li><img src="/img/logos/benin-excellence.webp" alt="Bénin Excellence" height="64" /></li>
              <li><img src="/img/logos/fondation-vallet.webp" alt="Fondation Vallet" height="64" /></li>
              <li><img src="/img/logos/africa50.webp" alt="Africa50" height="64" /></li>
              <li><img src="/img/logos/fss-cotonou.webp" alt="Faculté des Sciences de la Santé de Cotonou" height="64" /></li>
            </ul>
          </div>
        </section>

        {/* 3. Problème */}
        <section className="site-section" id="probleme">
          <div className="site-conteneur">
            <div className="sur-titre">Le constat</div>
            <h2 className="s-grand" data-reveal>Une maladie silencieuse.<br />Un suivi qui ne devrait pas l'être.</h2>
            <div className="s-trois-mots" data-reveal>
              <div className="rev" style={{ "--i": 0 }}><b>Silencieuse</b><span>Peu de symptômes : on la néglige facilement.</span></div>
              <div className="rev" style={{ "--i": 1 }}><b>Au long cours</b><span>Un traitement des années, qui demande une régularité de chaque jour.</span></div>
              <div className="rev" style={{ "--i": 2 }}><b>Vue de loin en loin</b><span>Le médecin ne voit le patient que quelques fois par an.</span></div>
            </div>
            <div className="s-avant-apres" data-reveal>
              <div className="s-avant rev" style={{ "--i": 0 }}>
                <small>Aujourd'hui</small>
                <ul>
                  <li>Consultation, ordonnance</li>
                  <li>Silence jusqu'à la prochaine visite</li>
                  <li>Tension et prise du traitement inconnues</li>
                  <li>Problèmes découverts tard</li>
                </ul>
              </div>
              <div className="s-fleche" aria-hidden="true"><Icone n="arrow" size={30} /></div>
              <div className="s-apres rev" style={{ "--i": 1 }}>
                <small>Avec TensionTché</small>
                <ul>
                  <li>Consultation, puis suivi paramétré</li>
                  <li>Mesures faites à domicile, courbe à l'appui</li>
                  <li>Prise du traitement visible chaque jour</li>
                  <li>Alerte au médecin quand c'est nécessaire</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Comment ça marche */}
        <section className="site-section blanc" id="comment">
          <div className="site-conteneur">
            <div className="sur-titre">Comment ça marche</div>
            <h2 data-reveal>Trois gestes simples, un suivi continu</h2>
            <div className="s-etapes">
              <div className="s-etape" data-reveal>
                <div className="s-etape-txt"><span className="s-num">1</span><h3>Je mesure et je saisis</h3><p>Au repos, avec un tensiomètre de bras. Je note la tension, le pouls et si j'ai pris mon traitement, en moins de deux minutes.</p></div>
                <div className="s-etape-img photo rev"><img src="/img/photos/mesure-domicile.webp" alt="Une personne mesure sa tension à domicile avec un tensiomètre de bras" loading="lazy" /><div className="s-incrust"><IlluMesure /></div></div>
              </div>
              <div className="s-etape inverse" data-reveal>
                <div className="s-etape-txt"><span className="s-num">2</span><h3>Je comprends où j'en suis</h3><p>Vert, orange ou rouge : un message clair me dit quoi faire tout de suite. Ma courbe montre la tendance, pas seulement un chiffre.</p></div>
                <div className="s-etape-img rev"><IlluComprendre /></div>
              </div>
              <div className="s-etape" data-reveal>
                <div className="s-etape-txt"><span className="s-num">3</span><h3>Mon médecin agit</h3><p>Il repère d'abord les patients qui ont besoin d'une action, m'envoie des conseils et règle mes seuils d'alerte.</p></div>
                <div className="s-etape-img photo rev"><img src="/img/photos/consultation.webp" alt="Un médecin mesure la tension d'un patient avec un brassard" loading="lazy" /><div className="s-incrust"><IlluMedecin /></div></div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Simulateur */}
        <section className="s-bleu s-essai" id="essai">
          <div className="site-conteneur moitie">
            <div data-reveal className="rev">
              <span className="s-pastille">Sans compte · Sans connexion</span>
              <h2>Un doute sur votre tension ? Vérifiez-la en 10 secondes.</h2>
              <p style={{ marginTop: 14 }}>
                Entrez une tension, indiquez où vous l'avez mesurée : vous obtenez tout de suite votre résultat et la conduite à tenir, selon les recommandations ESC 2024.
              </p>
              <Link href="/verifier" className="btn btn-blanc btn-grand" style={{ marginTop: 22 }}>Ouvrir la page complète <Icone n="arrow" size={20} /></Link>
            </div>
            <div data-reveal className="rev" style={{ "--i": 1 }}><div className="verre"><Verificateur compact /></div></div>
          </div>
        </section>

        {/* 6. Bien mesurer */}
        <section className="site-section" id="mesurer">
          <div className="site-conteneur">
            <div className="sur-titre">Bien mesurer</div>
            <h2 data-reveal>Six habitudes pour une mesure fiable</h2>
            <p className="doux s-intro" data-reveal>L'application affiche ce protocole à chaque saisie. Une bonne mesure vaut mieux que dix mesures faussées.</p>
            <figure className="s-banniere rev" data-reveal>
              <img src="/img/photos/brassard.webp" alt="Brassard de tensiomètre posé sur une table" loading="lazy" />
              <figcaption><b>Le bon brassard</b>Il doit correspondre à votre tour de bras : lisez l'indication portée sur le brassard avant la première mesure.</figcaption>
            </figure>
            <div className="s-bento" data-reveal>
              {CONSEILS_MESURE.map(([g, p, d], i) => (
                <div key={g} className={`s-bento-c rev${i === 2 ? " accent" : ""}`} style={{ "--i": i }}>
                  <b>{g}</b><em>{p}</em><span>{d}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. L'application */}
        <section className="site-section blanc" id="application">
          <div className="site-conteneur">
            <div className="sur-titre">L'application</div>
            <h2 data-reveal>Pensée pour le téléphone, utilisable partout</h2>
            <div className="s-telephones" data-reveal>
              <figure className="s-tel rev" style={{ "--i": 0 }}><div className="s-cadre"><img src="/img/saisie.webp" alt="Écran de saisie d'une mesure" loading="lazy" /></div><figcaption><b>Saisir</b>Deux gros boutons, le pouls, le traitement, les symptômes.</figcaption></figure>
              <figure className="s-tel milieu rev" style={{ "--i": 1 }}><div className="s-cadre"><img src="/img/accueil.webp" alt="Accueil patient avec dernière mesure et courbe" loading="lazy" /></div><figcaption><b>Comprendre</b>Dernière mesure, série de jours, courbe d'évolution.</figcaption></figure>
              <figure className="s-tel rev" style={{ "--i": 2 }}><div className="s-cadre"><img src="/img/histo.webp" alt="Historique des mesures" loading="lazy" /></div><figcaption><b>Suivre</b>Historique complet et conseils du médecin.</figcaption></figure>
            </div>
            <div className="s-retours" data-reveal>
              <div className="rev" style={{ "--i": 0 }}><i style={{ background: "#16a34a" }} /><p><b>Dans la cible</b><span>Bravo, continuez ainsi.</span></p></div>
              <div className="rev" style={{ "--i": 1 }}><i style={{ background: "#d97706" }} /><p><b>Un peu élevée</b><span>Reposez-vous cinq minutes puis refaites la mesure.</span></p></div>
              <div className="rev" style={{ "--i": 2 }}><i style={{ background: "#dc2626" }} /><p><b>Très élevée ou symptômes</b><span>Votre médecin est alerté. Contactez-le sans attendre.</span></p></div>
            </div>
          </div>
        </section>

        {/* 8. Médecins */}
        <section className="s-nuit" id="medecins">
          <div className="site-conteneur">
            <div className="moitie">
              <div data-reveal className="rev">
                <div className="sur-titre" style={{ color: "#9fd0fb" }}>Pour les médecins</div>
                <h2>Voyez d'abord ceux qui ont besoin de vous</h2>
                <p style={{ marginTop: 14 }}>
                  Vos patients sont classés par priorité. Vous jugez la tendance sur la courbe, pas sur une mesure isolée, et vous fixez les seuils d'alerte patient par patient.
                </p>
                <ul className="s-puces">
                  <li>Liste par couleur : Alerte, À relancer, À surveiller, Stable</li>
                  <li>Dossier du patient : antécédents, traitements, courbe, historique</li>
                  <li>Conseils personnalisés envoyés entre deux consultations</li>
                </ul>
                <Link href="/register/medecin" className="btn btn-blanc" style={{ marginTop: 22 }}>Créer mon espace médecin</Link>
              </div>
              <div data-reveal className="rev" style={{ "--i": 1 }}><ListeTri /></div>
            </div>
            <div className="s-navigateur rev" data-reveal>
              <div className="s-barre"><i /><i /><i /></div>
              <img src="/img/dossier.webp" alt="Dossier d'un patient : alerte, courbe, seuils et conseil" loading="lazy" />
            </div>
          </div>
        </section>

        {/* 9. Projet et pilote */}
        <section className="site-section" id="projet">
          <div className="site-conteneur">
            <div className="sur-titre">Le projet</div>
            <h2 data-reveal>Une démarche encadrée, étape par étape</h2>
            <div className="s-phases" data-reveal>
              {PHASES.map((p, i) => (
                <div key={p.n} className={`s-phase ${p.etat} rev`} style={{ "--i": i }}>
                  <span className="s-pt">{p.etat === "fait" ? <Icone n="check" size={16} /> : p.n}</span>
                  <b>{p.t}</b><p>{p.d}</p><small>{p.e}</small>
                </div>
              ))}
            </div>
            <div className="s-objectifs" data-reveal>
              <div className="s-obj-titre rev"><b>Objectifs du pilote</b><span>Des cibles à atteindre, pas des résultats : elles seront validées avec le cardiologue.</span></div>
              <div className="rev" style={{ "--i": 1 }}><strong>80 %</strong><span>ou plus des mesures prévues réalisées</span></div>
              <div className="rev" style={{ "--i": 2 }}><strong>&lt; 24 h</strong><span>entre une alerte et la réponse</span></div>
              <div className="rev" style={{ "--i": 3 }}><strong>&lt; 2 min</strong><span>pour une saisie par un patient novice</span></div>
            </div>
            <div className="s-clinique rev" data-reveal>
              <Icone n="shield" size={26} />
              <p><b>Cadre clinique.</b> Les seuils d'alerte par défaut (140/90 et 180/110) sont des exemples à valider avec un cardiologue avant tout suivi de patients. TensionTché n'établit aucun diagnostic.</p>
            </div>
          </div>
        </section>

        {/* 10. Équipe */}
        <section className="site-section blanc" id="equipe">
          <div className="site-conteneur">
            <div className="sur-titre">L'équipe</div>
            <h2 data-reveal>Santé, technologie et design réunis</h2>
            <div className="s-equipe" data-reveal>
              {EQUIPE.map(([ini, nom, role], i) => (
                <div key={nom} className="rev" style={{ "--i": i }}>
                  <span className="s-avatar" aria-hidden="true">{ini}</span>
                  <b>{nom}</b><p>{role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 11. Confidentialité */}
        <section className="site-section" id="confidentialite">
          <div className="site-conteneur">
            <div className="sur-titre">Confidentialité</div>
            <h2 data-reveal>Vos données de santé restent entre vous et votre médecin</h2>
            <div className="s-confid" data-reveal>
              <div className="rev" style={{ "--i": 0 }}><Icone n="check" size={26} /><b>Consentement explicite</b><span>Vous acceptez clairement l'usage de vos données avant de commencer.</span></div>
              <div className="rev" style={{ "--i": 1 }}><Icone n="shield" size={26} /><b>Accès limité</b><span>Seul votre médecin référent consulte votre dossier.</span></div>
              <div className="rev" style={{ "--i": 2 }}><Icone n="lock" size={26} /><b>Connexion chiffrée</b><span>Mots de passe protégés et échanges sécurisés.</span></div>
            </div>
          </div>
        </section>

        {/* 12. FAQ */}
        <section className="site-section blanc" id="faq">
          <div className="site-conteneur faq-colonne">
            <div className="sur-titre">Questions fréquentes</div>
            <h2 data-reveal>Vous vous demandez peut-être…</h2>
            <div className="faq" data-reveal>
              <details><summary>Mes données de santé sont-elles protégées ?</summary><p>Votre dossier n'est visible que par vous et par le médecin que vous choisissez à l'inscription. Les échanges sont chiffrés et les mots de passe ne sont jamais stockés en clair.</p></details>
              <details><summary>Faut-il un appareil particulier ?</summary><p>Un tensiomètre de bras validé, comme celui que vous utilisez déjà. L'application sert à saisir et suivre vos mesures, elle ne mesure rien elle-même.</p></details>
              <details><summary>Que se passe-t-il si ma tension est très élevée ?</summary><p>Vous voyez un message clair et votre médecin voit l'alerte en tête de sa liste. En cas de malaise, contactez un médecin ou les urgences : l'application ne remplace pas un avis médical.</p></details>
              <details><summary>Puis-je l'installer sur mon téléphone ?</summary><p>Oui. Elle s'installe depuis le navigateur, sans passer par une boutique d'applications, et s'ouvre ensuite comme une application.</p></details>
              <details><summary>Qui peut créer un compte médecin ?</summary><p>Le compte médecin demande un code d'invitation remis par l'équipe du projet.</p></details>
            </div>
          </div>
        </section>

        {/* 13. Appel final */}
        <section className="s-final">
          <img className="s-final-photo" src="/img/photos/patient-medecin.webp" alt="" aria-hidden="true" loading="lazy" />
          <EcgFond />
          <div className="site-conteneur" data-reveal>
            <h2>Prêt à suivre votre tension sereinement ?</h2>
            <p>Créez votre compte en une minute, choisissez votre médecin et faites votre première mesure.</p>
            <div className="btns">
              <Link href="/register" className="btn btn-blanc btn-grand">Créer mon compte patient</Link>
              <Link href="/login" className="btn btn-fantome btn-grand">J'ai déjà un compte</Link>
            </div>
          </div>
        </section>

        <footer className="s-pied">
          <div className="site-conteneur">
            <div className="s-pied-haut">
              <div><Marque clair /><p>Suivi à distance des patients hypertendus.<br />Projet du programme MedIA (Médecine et IA).</p></div>
              <nav aria-label="Pied de page">
                <a href="#comment">Comment ça marche</a><a href="#application">L'application</a><a href="#medecins">Pour les médecins</a><a href="#projet">Le projet</a><a href="#confidentialite">Confidentialité</a>
              </nav>
              <nav aria-label="Accès">
                <Link href="/verifier">Vérifier ma tension</Link><Link href="/login">Se connecter</Link><Link href="/register">Créer un compte patient</Link><Link href="/login">Espace professionnel</Link>
              </nav>
            </div>
            <p className="s-avert">TensionTché aide au suivi mais ne remplace pas un avis médical. En cas de symptômes ou de malaise, contactez immédiatement un médecin ou les urgences.</p>
            <ul className="s-logos pied">
              <li><img src="/img/logos/benin-excellence.webp" alt="Bénin Excellence" height="48" loading="lazy" /></li>
              <li><img src="/img/logos/fondation-vallet.webp" alt="Fondation Vallet" height="48" loading="lazy" /></li>
              <li><img src="/img/logos/africa50.webp" alt="Africa50" height="48" loading="lazy" /></li>
              <li><img src="/img/logos/fss-cotonou.webp" alt="Faculté des Sciences de la Santé de Cotonou" height="48" loading="lazy" /></li>
            </ul>
            <p className="s-merci">Photographies : Pexels (licence libre). Organisé par Bénin Excellence grâce à la Fondation Vallet, en collaboration avec Africa50, en partenariat avec la Faculté des Sciences de la Santé de Cotonou.</p>
          </div>
        </footer>
      </div>

      {/* Version application (mobile et application installée) */}
      <div className="vue-app"><AccueilMobile /></div>
    </>
  );
}
