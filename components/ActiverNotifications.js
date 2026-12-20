"use client";

import { useEffect, useState } from "react";
import { enregistrerPush, supprimerPush } from "@/app/actions.js";

function cleVersTableau(base64) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const brut = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...brut].map((c) => c.charCodeAt(0)));
}

// Bouton d'abonnement aux notifications du navigateur (Web Push).
export default function ActiverNotifications({ clePublique }) {
  const [etat, setEtat] = useState("chargement"); // chargement | non-supporte | refuse | inactif | actif
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return setEtat("non-supporte");
      if (Notification.permission === "denied") return setEtat("refuse");
      try {
        const reg = await navigator.serviceWorker.ready;
        const abo = await reg.pushManager.getSubscription();
        setEtat(abo ? "actif" : "inactif");
      } catch {
        setEtat("non-supporte");
      }
    })();
  }, []);

  async function activer() {
    setOccupe(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return setEtat(perm === "denied" ? "refuse" : "inactif");
      const reg = await navigator.serviceWorker.ready;
      const abo = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cleVersTableau(clePublique) });
      const j = abo.toJSON();
      const r = await enregistrerPush(j.endpoint, j.keys.p256dh, j.keys.auth);
      setEtat(r.ok ? "actif" : "inactif");
    } catch {
      setEtat("inactif");
    } finally {
      setOccupe(false);
    }
  }

  async function desactiver() {
    setOccupe(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const abo = await reg.pushManager.getSubscription();
      if (abo) {
        await supprimerPush(abo.endpoint);
        await abo.unsubscribe();
      }
      setEtat("inactif");
    } finally {
      setOccupe(false);
    }
  }

  const texte = {
    chargement: "Vérification…",
    "non-supporte": "Ce navigateur ne gère pas les notifications. Sur iPhone, ajoutez d'abord l'application à l'écran d'accueil.",
    refuse: "Notifications bloquées dans ce navigateur. Autorisez-les dans les réglages du site pour les activer.",
    inactif: "Recevez une alerte sur cet appareil, même application fermée.",
    actif: "Notifications actives sur cet appareil.",
  }[etat];

  return (
    <div className="ligne-notif">
      <p>{texte}</p>
      {etat === "inactif" && <button type="button" className="btn btn-plein" onClick={activer} disabled={occupe}>Activer les notifications</button>}
      {etat === "actif" && <button type="button" className="btn btn-sortie" onClick={desactiver} disabled={occupe}>Désactiver</button>}
    </div>
  );
}
