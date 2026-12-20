"use client";

import { useFormStatus } from "react-dom";

// Bouton d'envoi avec état de chargement : on voit tout de suite que ça travaille.
export default function BoutonEnvoi({ children, attente = "Un instant…", className = "btn btn-plein btn-grand btn-bloc", style }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`${className}${pending ? " en-cours" : ""}`} disabled={pending} aria-busy={pending} style={style}>
      {pending ? (<><span className="spin" aria-hidden="true" />{attente}</>) : children}
    </button>
  );
}
