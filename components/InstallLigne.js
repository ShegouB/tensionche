"use client";

import { useEffect, useState } from "react";
import Icone from "./Icone.js";

// Ligne discrète du profil : rouvre la fiche d'installation si l'application n'est pas encore installée.
export default function InstallLigne() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const installee = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    setVisible(!installee && (!!window.__bip || /iphone|ipad|ipod/i.test(navigator.userAgent)));
    const maj = () => setVisible(!!window.__bip);
    window.addEventListener("beforeinstallprompt", maj);
    return () => window.removeEventListener("beforeinstallprompt", maj);
  }, []);
  if (!visible) return null;
  return (
    <button type="button" className="ligne-action" onClick={() => window.dispatchEvent(new Event("tt-install"))}>
      <Icone n="down" size={20} /> Installer l'application sur mon téléphone
    </button>
  );
}
