import "./globals.css";
import Link from "next/link";
import { getSession } from "@/lib/auth.js";
import { deconnexion } from "./actions.js";
import PwaRegister from "@/components/PwaRegister.js";

export const metadata = {
  title: "TensioSuivi — suivi de la tension à distance",
  description: "Suivi à distance des patients hypertendus : saisie de la tension, courbes, alertes et conseils du médecin.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "TensioSuivi", statusBarStyle: "default" },
};

export const viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  let user = null;
  try {
    user = await getSession();
  } catch {
    user = null;
  }
  const accueil = user ? (user.role === "medecin" ? "/medecin" : "/patient") : "/";

  return (
    <html lang="fr">
      <body>
        <header className="entete">
          <div className="conteneur entete-ligne">
            <Link href={accueil} className="marque">
              <span aria-hidden="true" className="marque-logo">♥</span> TensioSuivi
            </Link>
            {user && (
              <form action={deconnexion} className="entete-user">
                <span className="nom">
                  {user.role === "medecin" ? "Dr " : ""}
                  {user.prenom} {user.nom}
                </span>
                <button type="submit" className="btn btn-discret">Se déconnecter</button>
              </form>
            )}
          </div>
        </header>
        <main className="conteneur">{children}</main>
        <footer className="pied conteneur">
          <PwaRegister />
          <p className="aide">
            Cette application aide au suivi mais ne remplace pas un avis médical. En cas de symptômes ou de malaise,
            contactez immédiatement un médecin ou les urgences.
          </p>
        </footer>
      </body>
    </html>
  );
}
