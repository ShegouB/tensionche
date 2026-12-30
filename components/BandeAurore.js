"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Ajuste la hauteur du bandeau aurore : il couvre l'en-tête de la page (et les éléments marqués data-bande),
// puis la première carte le chevauche de façon régulière sur toutes les pages.
export default function BandeAurore() {
  const chemin = usePathname();
  useEffect(() => {
    const c = document.querySelector(".coque-contenu");
    const m = c?.querySelector(".app-main");
    if (!c || !m) return;
    const calc = () => {
      const top = c.getBoundingClientRect().top;
      let bas = 0;
      const tete = m.querySelector(".entete-page, .profil-tete");
      if (tete) bas = tete.getBoundingClientRect().bottom - top + 54;
      m.querySelectorAll("[data-bande]").forEach((e) => {
        if (window.innerWidth >= 900 && e.closest(".acc-grille")) return;
        bas = Math.max(bas, e.getBoundingClientRect().bottom - top + 22);
      });
      if (bas > 0) c.style.setProperty("--bande", `${Math.round(bas)}px`);
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(m);
    window.addEventListener("resize", calc);
    document.fonts?.ready?.then(calc);
    return () => { ro.disconnect(); window.removeEventListener("resize", calc); c.style.removeProperty("--bande"); };
  }, [chemin]);
  return null;
}
