"use client";

import { useEffect, useRef, useState } from "react";
import Icone from "./Icone.js";

const CLE = "tt-install-ferme";
const PAUSE_JOURS = 7;

const estInstallee = () =>
  window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const estIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const estMobile = () => window.matchMedia("(max-width: 899px)").matches;

function recemmentFerme() {
  try {
    const t = Number(localStorage.getItem(CLE) || 0);
    return t && Date.now() - t < PAUSE_JOURS * 86400000;
  } catch {
    return false;
  }
}

// Enregistre le service worker et propose l'installation comme une application :
// une fiche discrète apparaît d'elle-même sur mobile, une seule fois par semaine au plus, jamais de bouton fixe.
export default function PwaRegister() {
  const [mode, setMode] = useState(null); // null | "natif" | "ios"
  const minuteur = useRef(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    if (estInstallee()) return;

    const planifier = (forcer) => {
      clearTimeout(minuteur.current);
      minuteur.current = setTimeout(() => {
        if (!forcer && (recemmentFerme() || !estMobile())) return;
        if (window.__bip) setMode("natif");
        else if (estIos()) setMode("ios");
      }, forcer ? 0 : 2500);
    };

    const avant = (e) => {
      e.preventDefault();
      window.__bip = e;
      planifier(false);
    };
    const installee = () => {
      window.__bip = null;
      setMode(null);
    };
    const demande = () => planifier(true);

    window.addEventListener("beforeinstallprompt", avant);
    window.addEventListener("appinstalled", installee);
    window.addEventListener("tt-install", demande);
    if (estIos()) planifier(false);
    return () => {
      clearTimeout(minuteur.current);
      window.removeEventListener("beforeinstallprompt", avant);
      window.removeEventListener("appinstalled", installee);
      window.removeEventListener("tt-install", demande);
    };
  }, []);

  const fermer = () => {
    try {
      localStorage.setItem(CLE, String(Date.now()));
    } catch {}
    setMode(null);
  };

  const installer = async () => {
    const e = window.__bip;
    if (!e) return fermer();
    e.prompt();
    try {
      await e.userChoice;
    } catch {}
    window.__bip = null;
    setMode(null);
  };

  if (!mode) return null;
  return (
    <div className="fiche-fond" role="dialog" aria-modal="true" aria-labelledby="fiche-titre" onClick={fermer}>
      <div className="fiche" onClick={(e) => e.stopPropagation()}>
        <div className="fiche-icone"><Icone n="heart" size={30} /></div>
        <h2 id="fiche-titre">Installer TensionTché</h2>
        {mode === "natif" ? (
          <>
            <p>Ajoutez l'application à votre écran d'accueil pour mesurer et consulter votre suivi en un geste, comme une application.</p>
            <button type="button" className="btn btn-plein btn-bloc" onClick={installer}>Installer</button>
          </>
        ) : (
          <>
            <p>Sur iPhone, ajoutez l'application à votre écran d'accueil :</p>
            <ol className="fiche-etapes">
              <li>Touchez le bouton <b>Partager</b> dans la barre de Safari.</li>
              <li>Choisissez <b>Sur l'écran d'accueil</b>.</li>
            </ol>
          </>
        )}
        <button type="button" className="btn btn-lien" onClick={fermer}>{mode === "natif" ? "Plus tard" : "Compris"}</button>
      </div>
    </div>
  );
}
