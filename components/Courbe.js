import { dateCourte, dateHeure } from "@/lib/dates.js";

// Courbe de la tension (systole et diastole). `mesures` : de la plus ancienne à la plus récente.
export default function Courbe({ mesures, seuils }) {
  if (!mesures.length) {
    return <p className="vide">Aucune mesure pour le moment.</p>;
  }
  const W = 560, H = 250, gauche = 42, droite = 14, haut = 14, bas = 32;
  const sys = mesures.map((m) => m.systole);
  const dia = mesures.map((m) => m.diastole);
  const yMin = Math.floor(Math.min(60, Math.min(...dia) - 10) / 10) * 10;
  const yMax = Math.ceil(Math.max(160, Math.max(...sys) + 10) / 10) * 10;
  const n = mesures.length;
  const x = (i) => (n === 1 ? (gauche + W - droite) / 2 : gauche + (i / (n - 1)) * (W - gauche - droite));
  const y = (v) => haut + (1 - (v - yMin) / (yMax - yMin)) * (H - haut - bas);
  const ligne = (vals) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");

  const graduations = [];
  for (let v = yMin; v <= yMax; v += 20) graduations.push(v);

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
          </>
        )}
        <path d={ligne(sys)} className="ligne-sys" />
        <path d={ligne(dia)} className="ligne-dia" />
        {mesures.map((m, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(m.systole)} r="3.5" className={`pt pt-${m.niveau}`}>
              <title>{`${dateHeure(m.mesure_le)} : ${m.systole}/${m.diastole}`}</title>
            </circle>
            <circle cx={x(i)} cy={y(m.diastole)} r="3.5" className="pt-dia">
              <title>{`${dateHeure(m.mesure_le)} : ${m.systole}/${m.diastole}`}</title>
            </circle>
          </g>
        ))}
        <text x={gauche} y={H - 8} className="axe">{dateCourte(mesures[0].mesure_le)}</text>
        {n > 1 && (
          <text x={W - droite} y={H - 8} textAnchor="end" className="axe">{dateCourte(mesures[n - 1].mesure_le)}</text>
        )}
      </svg>
      <figcaption>
        <span className="leg leg-sys">Systole</span>
        <span className="leg leg-dia">Diastole</span>
        {seuils && <span className="leg leg-seuil">Seuil « un peu élevée »</span>}
      </figcaption>
    </figure>
  );
}
