import "./globals.css";
import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/plus-jakarta-sans/latin-800.css";
import PwaRegister from "@/components/PwaRegister.js";

export const metadata = {
  title: { default: "TensionTché — ma tension, suivie avec mon médecin", template: "%s — TensionTché" },
  description: "Suivi à distance des patients hypertendus : saisie de la tension, courbes, alertes et conseils du médecin.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "TensionTché", statusBarStyle: "default" },
};

export const viewport = {
  themeColor: "#0a5cb8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
