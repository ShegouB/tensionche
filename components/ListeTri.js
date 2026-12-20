"use client";

import { useEffect, useRef, useState } from "react";

const H = 54;
// Exemple fictif : la liste se trie sous les yeux du visiteur, l'alerte monte en tête.
const LIGNES = [
  { n: "vert", l: "Stable", p: "Patient D", d: "Mesures dans la cible", ordre: 3 },
  { n: "orange", l: "À surveiller", p: "Patient C", d: "Élevée sur 3 jours", ordre: 2 },
  { n: "relance", l: "À relancer", p: "Patient B", d: "Aucune mesure depuis 48 h", ordre: 1 },
  { n: "rouge", l: "Alerte", p: "Patient A", d: "187/112, il y a 3 h", ordre: 0 },
];

export default function ListeTri() {
  const ref = useRef(null);
  const [trie, setTrie] = useState(false);
  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduit || !("IntersectionObserver" in window)) { setTrie(true); return; }
    let t;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { t = setTimeout(() => setTrie(true), 900); obs.disconnect(); }
    }, { threshold: 0.5 });
    obs.observe(ref.current);
    return () => { obs.disconnect(); clearTimeout(t); };
  }, []);
  return (
    <div className="liste-ex" aria-hidden="true">
      <b>À traiter en priorité</b>
      <div ref={ref} className="tri" style={{ height: H * LIGNES.length }}>
        {LIGNES.map((x, i) => (
          <div key={x.p} className={`l tri-l${trie && x.n === "rouge" ? " tri-alerte" : ""}`} style={{ top: (trie ? x.ordre : i) * H, height: H }}>
            <span className={`badge badge-${x.n}`}>{x.l}</span><b>{x.p}</b><span className="doux">{x.d}</span>
          </div>
        ))}
      </div>
      <small className="doux">Exemple d'affichage avec des données fictives.</small>
    </div>
  );
}
