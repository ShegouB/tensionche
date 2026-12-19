import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth.js";

export default async function Accueil() {
  const user = await getSession();
  if (user) redirect(user.role === "medecin" ? "/medecin" : "/patient");

  return (
    <>
      <h1>Suivre sa tension, même entre deux consultations</h1>
      <p>
        TensioSuivi relie le patient hypertendu et son médecin : le patient saisit sa tension à domicile, voit sa courbe
        évoluer, et le médecin est alerté quand une mesure l'exige.
      </p>
      <div className="grille-2">
        <section className="carte">
          <h2>Je suis patient</h2>
          <p>Créez votre compte, choisissez votre médecin et saisissez vos mesures.</p>
          <Link className="btn btn-bloc" href="/register">Créer mon compte patient</Link>
        </section>
        <section className="carte">
          <h2>Je suis médecin</h2>
          <p>Suivez vos patients, repérez ceux qui ont besoin d'une action et envoyez vos conseils.</p>
          <Link className="btn btn-bloc" href="/register/medecin">Créer mon compte médecin</Link>
        </section>
      </div>
      <p>
        Vous avez déjà un compte ? <Link href="/login">Se connecter</Link>
      </p>
    </>
  );
}
