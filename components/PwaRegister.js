"use client";

import { useEffect, useState } from "react";

// Enregistre le service worker et propose l'installation de l'application.
export default function PwaRegister() {
  const [invite, setInvite] = useState(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    if (!standalone && /iphone|ipad|ipod/i.test(navigator.userAgent)) setIos(true);

    const avant = (e) => {
      e.preventDefault();
      setInvite(e);
    };
    const installee = () => setInvite(null);
    window.addEventListener("beforeinstallprompt", avant);
    window.addEventListener("appinstalled", installee);
    return () => {
      window.removeEventListener("beforeinstallprompt", avant);
      window.removeEventListener("appinstalled", installee);
    };
  }, []);

  if (invite) {
    return (
      <button
        type="button"
        className="btn btn-discret"
        onClick={async () => {
          invite.prompt();
          await invite.userChoice;
          setInvite(null);
        }}
      >
        Installer l'application
      </button>
    );
  }
  if (ios) {
    return <p className="aide">Sur iPhone : touchez « Partager », puis « Sur l'écran d'accueil » pour installer l'application.</p>;
  }
  return null;
}
