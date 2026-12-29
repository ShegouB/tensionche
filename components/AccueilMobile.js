"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Marque from "./Marque.js";
import Icone from "./Icone.js";

const DIAPOS = [
  { t: "Mesurez, on vous rappelle.", d: "Un rappel chaque jour, deux minutes suffisent." },
  { t: "Comprenez en un coup d'œil.", d: "Vert, orange ou rouge : un message clair." },
  { t: "Votre médecin vous conseille.", d: "Il voit vos mesures et vous répond entre deux consultations." },
];

function CarteRappel() {
  return (
    <div className="am-carte">
      <div className="am-ligne"><span className="am-puce"><Icone n="bell" size={19} /></span><div><b>Mesure du matin</b><small>Il est 8 h, 2 minutes suffisent</small></div></div>
      <div className="am-champs"><div><small>Systolique</small><b>128</b></div><div><small>Diastolique</small><b>82</b></div></div>
      <div className="am-bouton">Enregistrer</div>
    </div>
  );
}
function CarteResultat() {
  return (
    <div className="am-carte">
      <div className="am-ligne"><span className="am-puce am-jaune"><Icone n="cardio" size={21} w={2.2} /></span><div><small>138/88 · à domicile</small><b>Tension élevée</b></div></div>
      <div className="am-echelle"><i style={{ flex: 3, background: "#34d399" }} /><i style={{ flex: 2, background: "#fbbf24" }} /><i style={{ flex: 2, background: "#fb923c" }} /><i style={{ flex: 2, background: "#ef4444" }} /></div>
      <p>Mesurez 2 fois le matin et 2 fois le soir pendant 3 jours.</p>
    </div>
  );
}
function CarteMedecin() {
  return (
    <div className="am-carte">
      <div className="am-ligne"><span className="am-puce am-plein">Dr</span><div><b>Conseil de votre médecin</b><small>Aujourd'hui</small></div></div>
      <p>Reposez-vous 5 minutes avant de mesurer, puis notez bien la prise de votre traitement.</p>
      <div className="am-vert"><Icone n="check" size={16} w={3} /> Dans la cible · 128/82</div>
    </div>
  );
}
const CARTES = [CarteRappel, CarteResultat, CarteMedecin];

// Accueil téléphone : diapos qui défilent (glisser) sur une photo floutée, actions toujours visibles.
export default function AccueilMobile() {
  const [i, setI] = useState(0);
  const piste = useRef(null);

  function surDefilement() {
    const el = piste.current;
    if (!el) return;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== i) setI(Math.max(0, Math.min(DIAPOS.length - 1, n)));
  }
  function aller(n) {
    const el = piste.current;
    if (el) el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
    setI(n);
  }

  return (
    <div className="am">
      <div className="am-haut">
        <img className="am-photo" src="/img/photos/patient-medecin.webp" alt="" aria-hidden="true" />
        <div className="am-voile" />
        <div className="am-marque"><Marque /></div>
        <div className="am-piste" ref={piste} onScroll={surDefilement}>
          {CARTES.map((C, k) => <div className="am-diapo" key={k} aria-hidden={k !== i}><C /></div>)}
        </div>
      </div>
      <div className="am-bas">
        <div className="am-points" role="tablist" aria-label="Présentation">
          {DIAPOS.map((_, k) => <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={`Diapo ${k + 1}`} className={k === i ? "on" : ""} onClick={() => aller(k)} />)}
        </div>
        <div className="am-texte" key={i} aria-live="polite">
          <h1>{DIAPOS[i].t}</h1>
          <p>{DIAPOS[i].d}</p>
        </div>
        <div className="am-actions">
          <Link href="/register" className="btn btn-plein btn-grand btn-bloc">Créer mon compte <Icone n="arrow" size={18} /></Link>
          <Link href="/login" className="btn btn-contour btn-grand btn-bloc">J'ai déjà un compte</Link>
        </div>
        <div className="am-pied">
          <Link href="/verifier"><Icone n="gauge" size={18} /> Vérifier ma tension</Link>
          <span aria-hidden="true" />
          <Link href="/login"><Icone n="user" size={18} /> Espace médecin</Link>
        </div>
      </div>
    </div>
  );
}
