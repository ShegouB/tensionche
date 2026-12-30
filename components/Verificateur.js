"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { classer, validerSaisie, moyenneSuivi, LIEUX } from "@/lib/esc.js";
import { SYMPTOMES } from "@/lib/symptomes.js";
import Icone from "./Icone.js";

const CLE_HISTO = "tt-verif-historique";
const CLE_SUIVI = "tt-verif-suivi";
const JOUR = 86400000;

const lire = (cle, defaut) => {
  try { const v = JSON.parse(localStorage.getItem(cle)); return v ?? defaut; } catch { return defaut; }
};
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch {} };
const quand = (t) => new Date(t).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

const POS_JAUGE = { normale: 17, elevee: 44, suspectee: 67, urgence: 89 };
function Jauge({ code }) {
  return (
    <div className="jauge-niv" aria-hidden="true">
      <div className="jauge-barres"><i style={{ flex: 3, background: "#34d399" }} /><i style={{ flex: 2, background: "#fbbf24" }} /><i style={{ flex: 2, background: "#fb923c" }} /><i style={{ flex: 2, background: "#ef4444" }} /></div>
      <span className="jauge-repere" style={{ left: `${POS_JAUGE[code] ?? 17}%` }} />
      <div className="jauge-noms"><span style={{ flex: 3 }}>Normale</span><span style={{ flex: 2 }}>Élevée</span><span style={{ flex: 2 }}>Suspectée</span><span style={{ flex: 2 }}>Urgence</span></div>
    </div>
  );
}

// Module de dépistage : fonctionne sans compte et sans connexion (le calcul se fait dans le navigateur).
export default function Verificateur({ compact = false }) {
  const [sys, setSys] = useState("");
  const [dia, setDia] = useState("");
  const [lieu, setLieu] = useState("");
  const [alerte, setAlerte] = useState(false);
  const [signes, setSignes] = useState([]);
  const [erreur, setErreur] = useState("");
  const [res, setRes] = useState(null);
  const [info, setInfo] = useState("");
  const [histo, setHisto] = useState([]);
  const [suivi, setSuivi] = useState(null);
  const [horsLigne, setHorsLigne] = useState(false);

  useEffect(() => {
    setHisto(lire(CLE_HISTO, []));
    setSuivi(lire(CLE_SUIVI, null));
    const maj = () => setHorsLigne(!navigator.onLine);
    maj();
    window.addEventListener("online", maj);
    window.addEventListener("offline", maj);
    return () => { window.removeEventListener("online", maj); window.removeEventListener("offline", maj); };
  }, []);

  const basculerSigne = (id) => setSignes((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  function valider(e) {
    e.preventDefault();
    setInfo("");
    const s = sys === "" ? NaN : Number(sys), d = dia === "" ? NaN : Number(dia);
    const err = validerSaisie(s, d) || (!lieu ? "Indiquez où la mesure a été faite." : null);
    if (err) { setErreur(err); setRes(null); return; }
    setErreur("");
    setRes({ systole: s, diastole: d, lieu, signeAlerte: alerte, signes: alerte ? signes : [], ...classer({ systole: s, diastole: d, lieu, signeAlerte: alerte }) });
  }

  function enregistrer() {
    if (!res) return;
    const liste = [{ t: Date.now(), systole: res.systole, diastole: res.diastole, lieu: res.lieu, code: res.code }, ...histo].slice(0, 50);
    setHisto(liste); ecrire(CLE_HISTO, liste);
    setInfo("Mesure enregistrée sur cet appareil.");
  }

  function demarrerSuivi() {
    if (!res) return;
    if (res.lieu !== "domicile") { setInfo("Le suivi sur 3 jours se fait à domicile. Refaites la mesure chez vous, puis choisissez « À domicile »."); return; }
    const base = suivi && Date.now() - suivi.debut < 8 * JOUR ? suivi : { debut: Date.now(), mesures: [] };
    const nouveau = { ...base, mesures: [...base.mesures, { t: Date.now(), systole: res.systole, diastole: res.diastole }] };
    setSuivi(nouveau); ecrire(CLE_SUIVI, nouveau);
    setInfo(base.mesures.length ? "Mesure ajoutée à votre suivi." : "Suivi démarré : votre première mesure est enregistrée.");
  }

  function arreterSuivi() { setSuivi(null); try { localStorage.removeItem(CLE_SUIVI); } catch {} }
  function effacer() { setHisto([]); ecrire(CLE_HISTO, []); }

  const moy = suivi ? moyenneSuivi(suivi.mesures) : null;
  const jourSuivi = suivi ? Math.min(3, Math.floor((Date.now() - suivi.debut) / JOUR) + 1) : 0;
  const suiviFini = suivi && Date.now() - suivi.debut >= 3 * JOUR;

  return (
    <div className={`verif${compact ? " verif-compact" : ""}`}>
      {horsLigne && <p className="astuce" role="status"><Icone n="pulse" size={20} /> Vous êtes hors ligne : le résultat s'affiche quand même.</p>}
      <form onSubmit={valider} noValidate>
        <div className="simu-champs">
          <div>
            <label htmlFor="v-sys">Systolique <span className="champ-aide">(chiffre du haut)</span></label>
            <input id="v-sys" type="number" inputMode="numeric" value={sys} onChange={(e) => setSys(e.target.value)} placeholder="120" />
          </div>
          <div>
            <label htmlFor="v-dia">Diastolique <span className="champ-aide">(chiffre du bas)</span></label>
            <input id="v-dia" type="number" inputMode="numeric" value={dia} onChange={(e) => setDia(e.target.value)} placeholder="80" />
          </div>
        </div>

        <fieldset className="verif-lieu">
          <legend>Lieu de la mesure <span className="obl">obligatoire</span></legend>
          <div className="choix-liste">
            {Object.entries(LIEUX).map(([k, l]) => (
              <label className="choix" key={k}>
                <input type="radio" name="lieu" value={k} checked={lieu === k} onChange={() => setLieu(k)} />
                <span className="choix-nom">{l}</span>
                <span className="coche"><Icone n="check" size={16} w={3} /></span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="interrupteur" htmlFor="v-alerte" style={{ marginTop: 14 }}>
          <span>J'ai un signe d'alerte<small>Cochez si vous avez un des signes ci-dessous en ce moment.</small></span>
          <input id="v-alerte" type="checkbox" checked={alerte} onChange={(e) => setAlerte(e.target.checked)} />
          <span className="piste" aria-hidden="true" />
        </label>
        {alerte && (
          <div className="liste-signes">
            <p className="champ-aide" style={{ margin: "0 0 6px" }}>Précisez si vous le pouvez (facultatif) :</p>
            {SYMPTOMES.map((s) => (
              <label className="case" key={s.id}>
                <input type="checkbox" checked={signes.includes(s.id)} onChange={() => basculerSigne(s.id)} />
                <span><b>{s.medical}</b> <small>{s.courant}</small></span>
              </label>
            ))}
          </div>
        )}

        {erreur && <div className="alerte alerte-erreur" role="alert" style={{ marginTop: 14 }}>{erreur}</div>}
        <button type="submit" className="btn btn-plein btn-bloc" style={{ marginTop: 16 }}>Voir mon résultat</button>
      </form>

      <div className="simu-resultat" aria-live="polite">
        {res && (
          <div className={`simu-carte retour-${res.couleur}`} key={`${res.code}-${res.systole}-${res.diastole}`}>
            <span className={`simu-ico ico-${res.couleur}`}><Icone n={res.couleur === "vert" ? "check" : "cardio"} size={22} w={2.4} /></span>
            <div>
              <b>{res.titre} · {res.systole}/{res.diastole} mmHg</b>
              <Jauge code={res.code} />
              <span>{res.message}</span>
              {res.parSigne && <span>Vous avez signalé un signe d'alerte : cela suffit à déclencher l'alerte, quelle que soit la valeur mesurée.</span>}
              {res.code === "urgence" && <a className="btn-appel" href="tel:112">Appeler les urgences</a>}
              <small className="lieu-res">Mesure {res.lieu === "domicile" ? "à domicile" : "au cabinet"}</small>
            </div>
          </div>
        )}
      </div>

      {res && (
        <div className="verif-actions">
          <button type="button" className="btn btn-plein" onClick={enregistrer}>Enregistrer cette mesure</button>
          <button type="button" className="btn btn-contour" onClick={demarrerSuivi}>{suivi ? "Ajouter au suivi sur 3 jours" : "Démarrer un suivi sur 3 jours"}</button>
        </div>
      )}
      {info && <p className="verif-info" role="status">{info}</p>}

      {suivi && (
        <section className="verif-suivi">
          <h3>Suivi sur 3 jours · jour {jourSuivi}/3</h3>
          <p className="champ-aide">Mesurez deux fois le matin et deux fois le soir, assis et au repos, pendant 3 jours (idéalement 7). {suivi.mesures.length} mesure{suivi.mesures.length > 1 ? "s" : ""} enregistrée{suivi.mesures.length > 1 ? "s" : ""}.</p>
          {moy && (
            <div className={`simu-carte retour-${moy.couleur}`}>
              <div>
                <b>Moyenne : {moy.systole}/{moy.diastole} mmHg · {moy.titre}</b>
                <span>{suiviFini ? moy.message : "Résultat provisoire : la moyenne se lit à la fin des 3 jours."}</span>
              </div>
            </div>
          )}
          <button type="button" className="lien-discret" onClick={arreterSuivi}>Arrêter ce suivi</button>
        </section>
      )}

      {!compact && histo.length > 0 && (
        <section className="verif-histo">
          <h3>Mes mesures enregistrées sur cet appareil</h3>
          <ul>
            {histo.slice(0, 8).map((h) => (
              <li key={h.t}><b>{h.systole}/{h.diastole}</b><span>{quand(h.t)} · {h.lieu === "domicile" ? "domicile" : "cabinet"}</span><span className={`badge badge-${h.code === "urgence" ? "rouge" : h.code === "suspectee" ? "rouge" : h.code === "elevee" ? "orange" : "vert"}`}>{classer({ systole: h.systole, diastole: h.diastole, lieu: h.lieu }).titre}</span></li>
            ))}
          </ul>
          <button type="button" className="lien-discret" onClick={effacer}>Effacer ces mesures</button>
        </section>
      )}

      <p className="champ-aide" style={{ marginTop: 14 }}>
        Outil d'information selon les recommandations ESC 2024 : il ne pose pas de diagnostic et ne remplace pas un avis médical. Vos données restent sur cet appareil. {compact && <Link href="/verifier">Ouvrir le module complet</Link>}
      </p>
    </div>
  );
}
