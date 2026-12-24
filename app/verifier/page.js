import Link from "next/link";
import Marque from "@/components/Marque.js";
import Icone from "@/components/Icone.js";
import Verificateur from "@/components/Verificateur.js";
import { ConditionsMesure } from "@/components/Conditions.js";

export const metadata = { title: "Vérifier ma tension", description: "Saisissez votre tension et obtenez tout de suite votre résultat et la conduite à tenir (recommandations ESC 2024)." };

export default function Verifier() {
  return (
    <div className="page-verif">
      <header className="verif-tete">
        <Link href="/" className="btn-retour" aria-label="Retour à l'accueil"><Icone n="back" size={20} /></Link>
        <Marque />
      </header>
      <main className="verif-corps">
        <h1>Vérifier ma tension</h1>
        <p className="doux">Sans compte, en quelques secondes, même sans connexion. Idéal pour un dépistage.</p>
        <div className="carte"><Verificateur /></div>

        <section className="carte verif-def">
          <h2>Qu'est-ce que l'hypertension ?</h2>
          <p>L'hypertension artérielle est une maladie <b>non transmissible</b>, <b>chronique</b> et <b>silencieuse</b> : elle ne se voit pas et ne fait souvent pas mal, mais elle abîme peu à peu le cœur, le cerveau, les reins et les yeux. Seule la mesure de la tension permet de la repérer.</p>
        </section>

        <section className="carte">
          <h2>Bien mesurer sa tension</h2>
          <ConditionsMesure />
        </section>

        <section className="carte verif-cta">
          <h2>Vous êtes suivi pour une hypertension ?</h2>
          <p>Créez votre compte TensionTché : votre médecin voit vos mesures et vous conseille.</p>
          <div className="verif-actions"><Link className="btn btn-plein" href="/register">Créer mon compte</Link><Link className="btn btn-contour" href="/login">Me connecter</Link></div>
        </section>
      </main>
    </div>
  );
}
