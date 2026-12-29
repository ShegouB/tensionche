"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Marque from "./Marque.js";

const LIENS = [
  ["comment", "Comment ça marche"],
  ["essai", "Essayer"],
  ["application", "L'application"],
  ["medecins", "Médecins"],
  ["projet", "Le projet"],
];

// Barre du site : devient compacte avec une ombre au défilement, et souligne la section en cours.
export default function NavSite() {
  const [defile, setDefile] = useState(false);
  const [actif, setActif] = useState("");

  useEffect(() => {
    const onScroll = () => setDefile(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    let obs;
    if ("IntersectionObserver" in window) {
      obs = new IntersectionObserver(
        (entries) => entries.forEach((e) => e.isIntersecting && setActif(e.target.id)),
        { rootMargin: "-45% 0px -50% 0px" }
      );
      LIENS.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    }
    return () => { window.removeEventListener("scroll", onScroll); obs?.disconnect(); };
  }, []);

  return (
    <div className={`site-barre${defile ? " compacte" : ""}`}>
      <div className="site-conteneur site-nav">
        <Marque />
        <nav aria-label="Sections">
          {LIENS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={actif === id ? "on" : ""}>{label}</a>
          ))}
          <Link href="/verifier" className="nav-verif"><i aria-hidden="true" />Vérifier ma tension</Link>
        </nav>
        <div className="btns">
          <Link href="/login" className="btn btn-contour btn-petit">Se connecter</Link>
          <Link href="/register" className="btn btn-plein btn-petit">Créer un compte</Link>
        </div>
      </div>
    </div>
  );
}
