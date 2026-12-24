"use client";

import { useEffect } from "react";

// Bloque l'envoi du formulaire si la diastolique est supérieure ou égale à la systolique.
export default function GardeTension() {
  useEffect(() => {
    const sys = document.getElementById("systole");
    const dia = document.getElementById("diastole");
    if (!sys || !dia) return;
    const verifier = () => {
      const s = Number(sys.value), d = Number(dia.value);
      const faux = sys.value !== "" && dia.value !== "" && d >= s;
      dia.setCustomValidity(faux ? "La diastolique (chiffre du bas) doit être inférieure à la systolique (chiffre du haut)." : "");
      const msg = document.getElementById("garde-tension");
      if (msg) msg.hidden = !faux;
    };
    sys.addEventListener("input", verifier);
    dia.addEventListener("input", verifier);
    return () => { sys.removeEventListener("input", verifier); dia.removeEventListener("input", verifier); };
  }, []);
  return <p id="garde-tension" className="alerte alerte-erreur" role="alert" hidden>La diastolique (chiffre du bas) doit être inférieure à la systolique (chiffre du haut). Vérifiez votre saisie.</p>;
}
