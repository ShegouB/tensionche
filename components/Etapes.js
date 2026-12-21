"use client";

import { Children, useEffect, useRef, useState } from "react";

// Formulaire en étapes. Sans JavaScript, toutes les étapes restent visibles et le formulaire s'envoie normalement.
export default function Etapes({ labels, children }) {
  const items = Children.toArray(children);
  const [n, setN] = useState(0);
  const [actif, setActif] = useState(false);
  const refs = useRef([]);
  useEffect(() => setActif(true), []);

  const valider = () => {
    const zone = refs.current[n];
    if (!zone) return true;
    const mdp = zone.querySelector("#mdp");
    const mdp2 = zone.querySelector("#mdp2");
    if (mdp && mdp2) mdp2.setCustomValidity(mdp.value !== mdp2.value ? "Les deux mots de passe ne sont pas identiques." : "");
    for (const c of zone.querySelectorAll("input, textarea, select")) {
      if (!c.checkValidity()) { c.reportValidity(); return false; }
    }
    return true;
  };
  const aller = (i) => { setN(i); if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <>
      {actif && (
        <ol className="etapes-barre" aria-label="Progression">
          {labels.map((l, i) => (
            <li key={l} className={i === n ? "on" : i < n ? "fait" : ""} aria-current={i === n ? "step" : undefined}>
              <span>{i < n ? "✓" : i + 1}</span>{l}
            </li>
          ))}
        </ol>
      )}
      {items.map((it, i) => (
        <div key={i} ref={(e) => (refs.current[i] = e)} hidden={actif && i !== n}>{it}</div>
      ))}
      {actif && (
        <div className="etapes-nav">
          {n > 0 && <button type="button" className="btn btn-contour" onClick={() => aller(n - 1)}>Retour</button>}
          {n < items.length - 1 && <button type="button" className="btn btn-plein" onClick={() => valider() && aller(n + 1)}>Continuer</button>}
        </div>
      )}
    </>
  );
}
