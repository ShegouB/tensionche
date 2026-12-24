import Link from "next/link";
import { dateRelative, initiales } from "@/lib/dates.js";
import { LIBELLE_STATUT } from "@/lib/statut.js";
import Icone from "./Icone.js";

export const AV = { rouge: "av-rouge", orange: "av-orange", relance: "av-relance", vert: "av-vert", attente: "av-relance", arrete: "av-relance" };

const COUL = { rouge: "#c0261a", orange: "#b86a00", relance: "#6b7f95", vert: "#0b8f7e", attente: "#6b7f95", arrete: "#6b7f95" };

export function Spark({ vals = [], code }) {
  if (vals.length < 2) return null;
  const W = 84, H = 30, mn = Math.min(...vals), mx = Math.max(...vals);
  const pts = vals.map((v, i) => [2 + (i * (W - 4)) / (vals.length - 1), H - 3 - ((v - mn) / (mx - mn || 1)) * (H - 8)]);
  const [ex, ey] = pts[pts.length - 1];
  return (
    <svg className="spark" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Systole sur les ${vals.length} dernières mesures, de ${vals[0]} à ${vals[vals.length - 1]}`}>
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={COUL[code]} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={ex} cy={ey} r="3.2" fill={COUL[code]} />
    </svg>
  );
}

export function CartePatient({ p, detail }) {
  return (
    <Link href={`/medecin/${p.id}`} data-nom={`${p.prenom} ${p.nom}`.toLowerCase()} className={`carte-patient p-${p.statut.code}`}>
      <span className={`av ${AV[p.statut.code]}`}>{initiales(p.prenom, p.nom)}</span>
      <div className="corps">
        <b>{p.prenom} {p.nom}</b>
        <span>{detail ?? (p.derniere ? `${p.derniere.systole}/${p.derniere.diastole} · ${dateRelative(p.derniere.mesure_le)}` : "Aucune mesure")}</span>
      </div>
      <Spark vals={p.spark} code={p.statut.code} />
      <span className={`badge badge-${p.statut.code}`}>{LIBELLE_STATUT[p.statut.code]}</span>
      <Icone n="right" size={18} />
    </Link>
  );
}

