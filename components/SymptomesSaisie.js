"use client";

import { useState } from "react";
import { SYMPTOMES } from "@/lib/symptomes.js";

// Interrupteur « J'ai des symptômes » : quand il est activé, la liste des signes à préciser apparaît.
export default function SymptomesSaisie() {
  const [oui, setOui] = useState(false);
  return (
    <div className="bloc-symptomes">
      <label className="interrupteur" htmlFor="symptomes_oui">
        <span>J'ai des symptômes<small>céphalées intenses, douleur thoracique, troubles visuels…</small></span>
        <input id="symptomes_oui" name="symptomes_oui" type="checkbox" checked={oui} onChange={(e) => setOui(e.target.checked)} />
        <span className="piste" aria-hidden="true" />
      </label>
      {oui && (
        <div className="liste-signes">
          <p className="champ-aide" style={{ margin: "0 0 6px" }}>Cochez ce que vous ressentez :</p>
          {SYMPTOMES.map((s) => (
            <label className="case" key={s.id}>
              <input type="checkbox" name="sympt" value={s.id} />
              <span><b>{s.medical}</b> <small>{s.courant}</small></span>
            </label>
          ))}
          <label htmlFor="symptomes" style={{ marginTop: 14 }}>Autres précisions <span className="champ-aide">(facultatif)</span></label>
          <input id="symptomes" name="symptomes" type="text" maxLength={500} />
        </div>
      )}
    </div>
  );
}
