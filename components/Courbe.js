import { dateCourte } from "@/lib/dates.js";

// Courbe de la tension (systole et diastole). `mesures` : de la plus ancienne à la plus récente.
export default function Courbe({ mesures, seuils, rouge = false }) {
  if (!mesures.length) {
    return <p className="vide">Aucune mesure pour le moment. Saisissez votre première mesure pour voir apparaître la courbe.</p>;
  }
  const W = 420, H = 250, gauche = 36, droite = 12, haut = 14, bas = 30;
  const sys = mesures.map((m) => m.systole);
  const dia = mesures.map((m) => m.diastole);
  const yMin = Math.floor(Math.min(60, Math.min(...dia) - 10) / 10) * 10;
  const yMax = Math.ceil(Math.max(160, Math.max(...sys) + 10, rouge && seuils ? seuils.seuil_sys_rouge + 10 : 0) / 10) * 10;
  const n = mesures.length;
  const x = (i) => (n === 1 ? (gauche + W - droite) / 2 : gauche + (i / (n - 1)) * (W - gauche - droite));
  const y = (v) => haut + (1 - (v - yMin) / (yMax - yMin)) * (H - haut - bas);
  const ligne = (vals) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");

  const pas = yMax - yMin > 120 ? 40 : 20;
  const graduations = [];
  for (let v = yMin; v <= yMax; v += pas) graduations.push(v);
  const milieu = n > 2 ? Math.floor((n - 1) / 2) : null;

  return (
    <figure className="courbe">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Courbe de la tension systolique et diastolique dans le temps">
        {graduations.map((v) => (
          <g key={v}>
            <line x1={gauche} x2={W - droite} y1={y(v)} y2={y(v)} className="grille" />
            <text x={gauche - 6} y={y(v) + 4} textAnchor="end" className="axe">{v}</text>
          </g>
        ))}
        {seuils && (
          <>
            <line x1={gauche} x2={W - droite} y1={y(seuils.seuil_sys_orange)} y2={y(seuils.seuil_sys_orange)} className="seuil" />
            <line x1={gauche} x2={W - droite} y1={y(seuils.seuil_dia_orange)} y2={y(seuils.seuil_dia_orange)} className="seuil" />
            {rouge && <line x1={gauche} x2={W - droite} y1={y(seuils.seuil_sys_rouge)} y2={y(seuils.seuil_sys_rouge)} className="seuil-rouge" />}
          </>
        )}
        <path d={ligne(sys)} className="ligne-sys" pathLength="1" />
        <path d={ligne(dia)} className="ligne-dia" pathLength="1" />
        {mesures.map((m, i) => (
          <g key={i} className="pts" style={{ "--k": i / Math.max(1, n) }}>
            <circle cx={x(i)} cy={y(m.systole)} r={n > 20 ? 3 : 4.5} className={`pt pt-${m.niveau}`}>
              <title>{`${dateCourte(m.mesure_le)} : ${m.systole}/${m.diastole}`}</title>
            </circle>
            <circle cx={x(i)} cy={y(m.diastole)} r={n > 20 ? 3 : 4.5} className="pt-dia" />
          </g>
        ))}
        <text x={gauche} y={H - 8} className="axe">{dateCourte(mesures[0].mesure_le)}</text>
        {milieu !== null && (
          <text x={x(milieu)} y={H - 8} textAnchor="middle" className="axe">{dateCourte(mesures[milieu].mesure_le)}</text>
        )}
        {n > 1 && (
          <text x={W - droite} y={H - 8} textAnchor="end" className="axe">{dateCourte(mesures[n - 1].mesure_le)}</text>
        )}
      </svg>
      <figcaption>
        <span className="leg leg-sys">Systole</span>
        <span className="leg leg-dia">Diastole</span>
        {seuils && <span className="leg leg-seuil">Seuil orange</span>}
        {seuils && rouge && <span className="leg leg-rouge">Seuil rouge</span>}
      </figcaption>
    </figure>
  );
}
