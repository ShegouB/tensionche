"use client";

import { useRef } from "react";

// Champ numérique avec gros boutons − et +. Fonctionne aussi sans les boutons (saisie au clavier).
export default function Stepper({ id, name, label, aide, min, max, depart, actif = false }) {
  const ref = useRef(null);
  const bouger = (d) => {
    const el = ref.current;
    const v = el.value === "" ? depart : Number(el.value) + d;
    el.value = Math.min(max, Math.max(min, v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  return (
    <div className={`stepper${actif ? " stepper-actif" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <input ref={ref} id={id} name={name} type="number" inputMode="numeric" min={min} max={max} required placeholder="—" />
      <span className="stepper-aide">{aide}</span>
      <div className="stepper-btns">
        <button type="button" onClick={() => bouger(-1)} aria-label={`Diminuer ${label}`}>−</button>
        <button type="button" onClick={() => bouger(1)} aria-label={`Augmenter ${label}`}>+</button>
      </div>
    </div>
  );
}
