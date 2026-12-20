"use client";

import { useEffect, useState } from "react";

// Chiffre qui monte jusqu'à sa valeur (le serveur affiche déjà la bonne valeur).
export default function Compte({ v, duree = 700 }) {
  const [n, setN] = useState(v);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let debut;
    let id;
    const pas = (t) => {
      debut ??= t;
      const p = Math.min(1, (t - debut) / duree);
      setN(Math.round(v * (1 - Math.pow(1 - p, 3))));
      if (p < 1) id = requestAnimationFrame(pas);
    };
    setN(0);
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [v, duree]);
  return <>{n}</>;
}
