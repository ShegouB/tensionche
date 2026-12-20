"use client";

import Icone from "./Icone.js";

// Filtre instantané des patients pendant la frappe (le formulaire reste utilisable sans JavaScript).
export default function RechercheLive({ defaut = "", filtre }) {
  const filtrer = (v) => {
    const q = v.trim().toLowerCase();
    document.querySelectorAll("[data-nom]").forEach((el) => {
      el.hidden = q !== "" && !el.dataset.nom.includes(q);
    });
  };
  return (
    <form className="recherche" action="/medecin" role="search">
      {filtre !== "tous" && <input type="hidden" name="f" value={filtre} />}
      <input type="text" name="q" defaultValue={defaut} placeholder="Rechercher un patient" aria-label="Rechercher un patient" onInput={(e) => filtrer(e.target.value)} autoComplete="off" />
      <button type="submit" aria-label="Rechercher"><Icone n="search" size={20} /></button>
    </form>
  );
}
