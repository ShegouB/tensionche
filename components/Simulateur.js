"use client";

import { useState } from "react";
import { SEUILS_DEFAUT, niveauMesure } from "@/lib/rules.js";
import Icone from "./Icone.js";

const TEXTES = {
  vert: ["Tension dans la cible", "Bravo. Continuez à mesurer et à prendre votre traitement régulièrement."],
  orange: ["Un peu élevée", "Reposez-vous cinq minutes, assis, puis refaites la mesure. Si cela dure, votre médecin sera prévenu."],
  rouge: ["Très élevée ou symptômes", "Votre médecin voit l'alerte. Contactez-le sans attendre, ou les urgences en cas de malaise."],
};

export default function Simulateur() {
  const [sys, setSys] = useState(135);
  const [dia, setDia] = useState(85);
  const [sympt, setSympt] = useState(false);
  const valide = sys > dia && sys >= 60 && sys <= 260 && dia >= 30 && dia <= 160;
  const niveau = valide ? niveauMesure({ systole: sys, diastole: dia, symptomes: sympt }, SEUILS_DEFAUT) : null;
  const pos = Math.min(100, Math.max(0, ((sys - 90) / (200 - 90)) * 100));
  const lire = (v, set, min, max) => set(Math.min(max, Math.max(min, Number(v) || 0)));

  return (
    <div className="simu">
      <div className="simu-champs">
        <div>
          <label htmlFor="sim-sys">Systole <span className="champ-aide">(le chiffre du haut)</span></label>
          <div className="simu-num">
            <button type="button" onClick={() => lire(sys - 1, setSys, 0, 260)} aria-label="Diminuer la systole">−</button>
            <input id="sim-sys" type="number" inputMode="numeric" value={sys} onChange={(e) => setSys(Number(e.target.value))} />
            <button type="button" onClick={() => lire(sys + 1, setSys, 0, 260)} aria-label="Augmenter la systole">+</button>
          </div>
        </div>
        <div>
          <label htmlFor="sim-dia">Diastole <span className="champ-aide">(le chiffre du bas)</span></label>
          <div className="simu-num">
            <button type="button" onClick={() => lire(dia - 1, setDia, 0, 160)} aria-label="Diminuer la diastole">−</button>
            <input id="sim-dia" type="number" inputMode="numeric" value={dia} onChange={(e) => setDia(Number(e.target.value))} />
            <button type="button" onClick={() => lire(dia + 1, setDia, 0, 160)} aria-label="Augmenter la diastole">+</button>
          </div>
        </div>
      </div>
      <label className="interrupteur" htmlFor="sim-sympt" style={{ marginTop: 14 }}>
        <span>J'ai des symptômes<small>maux de tête forts, vertiges, douleur dans la poitrine…</small></span>
        <input id="sim-sympt" type="checkbox" checked={sympt} onChange={(e) => setSympt(e.target.checked)} />
        <span className="piste" aria-hidden="true" />
      </label>
      <div className="simu-jauge" aria-hidden="true">
        <span className="zone z-vert" /><span className="zone z-orange" /><span className="zone z-rouge" />
        <span className="curseur" style={{ left: `${pos}%` }} />
      </div>
      <div className="simu-resultat" aria-live="polite">
        {niveau ? (
          <div className={`simu-carte retour-${niveau}`} key={niveau}>
            <span className={`simu-ico ico-${niveau}`}><Icone n={niveau === "vert" ? "check" : "cardio"} size={22} w={2.4} /></span>
            <div><b>{TEXTES[niveau][0]}</b><span>{TEXTES[niveau][1]}</span></div>
          </div>
        ) : (
          <div className="simu-carte"><div><b>Vérifiez les chiffres</b><span>La systole (en haut) doit être plus grande que la diastole.</span></div></div>
        )}
      </div>
      <p className="champ-aide" style={{ marginTop: 10 }}>Simulation indicative avec les seuils par défaut (140/90 et 180/110). Votre médecin peut les adapter. Cela ne remplace pas un avis médical.</p>
    </div>
  );
}
