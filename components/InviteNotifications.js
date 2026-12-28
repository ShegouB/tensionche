"use client";

import { useEffect, useState } from "react";
import { enregistrerPush } from "@/app/actions.js";

function cleVersTableau(base64) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const brut = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...brut].map((c) => c.charCodeAt(0)));
}

const lire = (stock, cle) => { try { return stock.getItem(cle); } catch { return null; } };
const ecrire = (stock, cle, v) => { try { stock.setItem(cle, v); } catch {} };

// Comme une application native : plus de bouton Activer/Désactiver.
// À chaque ouverture, on regarde l'autorisation du système :
//  - accordée : l'appareil est relié au compte connecté, sans rien afficher ;
//  - jamais demandée : un bandeau explique l'intérêt, puis la demande du système s'ouvre au toucher ;
//  - refusée : un message explique comment la réactiver dans les réglages (au plus une fois par jour).
export default function InviteNotifications({ clePublique }) {
  const [mode, setMode] = useState(null); // null | demande | refuse | installer

  async function relier() {
    const reg = await navigator.serviceWorker.ready;
    let abo = await reg.pushManager.getSubscription();
    if (!abo) abo = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cleVersTableau(clePublique) });
    const j = abo.toJSON();
    await enregistrerPush(j.endpoint, j.keys.p256dh, j.keys.auth);
  }

  useEffect(() => {
    (async () => {
      try {
        if (!clePublique) return;
        const iphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
        const installee = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
        const aujourdhui = new Date().toISOString().slice(0, 10);
        if (iphone && !installee) {
          if (lire(localStorage, "notif-installer") !== aujourdhui) setMode("installer");
          return;
        }
        if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
        if (Notification.permission === "granted") return void (await relier());
        if (Notification.permission === "denied") {
          if (lire(localStorage, "notif-refuse") !== aujourdhui) setMode("refuse");
          return;
        }
        if (lire(sessionStorage, "notif-plus-tard") !== "1") setMode("demande");
      } catch {
        // silencieux : l'application reste utilisable sans notifications
      }
    })();
  }, [clePublique]);

  async function autoriser() {
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") await relier();
      if (perm === "denied") ecrire(localStorage, "notif-refuse", new Date().toISOString().slice(0, 10));
    } catch {}
    setMode(null);
  }
  function plusTard() { ecrire(sessionStorage, "notif-plus-tard", "1"); setMode(null); }
  function fermer(cle) { ecrire(localStorage, cle, new Date().toISOString().slice(0, 10)); setMode(null); }

  if (!mode) return null;
  return (
    <div className="bandeau-notif" role="dialog" aria-label="Notifications">
      {mode === "demande" && (
        <>
          <div className="texte"><strong>Recevez vos rappels de mesure</strong><span>Une alerte sur ce téléphone, même application fermée, pour ne pas perdre votre série.</span></div>
          <div className="actions"><button type="button" className="btn btn-plein" onClick={autoriser}>Autoriser</button><button type="button" className="btn btn-lien" onClick={plusTard}>Plus tard</button></div>
        </>
      )}
      {mode === "refuse" && (
        <>
          <div className="texte"><strong>Les notifications sont bloquées</strong><span>Pour recevoir vos rappels : ouvrez les réglages du site dans votre navigateur (le cadenas ou les trois points), puis Notifications, et choisissez Autoriser.</span></div>
          <div className="actions"><button type="button" className="btn btn-lien" onClick={() => fermer("notif-refuse")}>Compris</button></div>
        </>
      )}
      {mode === "installer" && (
        <>
          <div className="texte"><strong>Installez l'application pour recevoir les rappels</strong><span>Sur iPhone : touchez Partager dans Safari, puis « Sur l'écran d'accueil ». Ouvrez ensuite TensionTché depuis son icône.</span></div>
          <div className="actions"><button type="button" className="btn btn-lien" onClick={() => fermer("notif-installer")}>Compris</button></div>
        </>
      )}
    </div>
  );
}
