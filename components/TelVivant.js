"use client";

import { useEffect, useState } from "react";

const ETATS = [
  { s: 128, d: 82, n: "vert", label: "Dans la cible", note: "Continuez à mesurer matin et soir, et notez bien la prise de votre traitement.", titre: "Conseil de votre médecin" },
  { s: 142, d: 91, n: "orange", label: "Un peu élevée", note: "Reposez-vous cinq minutes, puis refaites la mesure.", titre: "Message de l'application" },
  { s: 187, d: 112, n: "rouge", label: "Très élevée", note: "Votre médecin est alerté. Contactez-le sans attendre.", titre: "Alerte envoyée" },
];

// Téléphone du hero : la mesure change toute seule et le message suit.
export default function TelVivant() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % ETATS.length), 3600);
    return () => clearInterval(t);
  }, []);
  const e = ETATS[i];
  return (
    <div className="tel" aria-hidden="true">
      <h4>Bonjour, Aïcha</h4>
      <small>Exemple fictif</small>
      <div className={`tel-carte tel-${e.n}`}>
        <small>Dernière mesure</small>
        <div key={e.s}><b className="gros">{e.s}/{e.d}</b> <small>mmHg</small></div>
        <span className={`badge badge-${e.n}`}>{e.label}</span>
      </div>
      <div className="tel-courbe">
        <svg viewBox="0 0 220 70"><path className="trace" pathLength="1" d="M4 40 L36 36 L68 42 L100 33 L132 38 L164 30 L216 12" /></svg>
      </div>
      <div className="tel-btn">Saisir ma mesure</div>
      <div className="flottant flottant-2" key={`m${i}`}><b>{e.titre}</b>{e.note}</div>
      <div className="flottant flottant-1"><b>Rappel</b>C'est l'heure de mesurer votre tension.</div>
    </div>
  );
}
