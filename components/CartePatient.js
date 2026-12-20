import Link from "next/link";
import { dateRelative, initiales } from "@/lib/dates.js";
import { LIBELLE_STATUT } from "@/lib/statut.js";
import Icone from "./Icone.js";

export const AV = { rouge: "av-rouge", orange: "av-orange", relance: "av-relance", vert: "av-vert" };

export function CartePatient({ p, detail }) {
  return (
    <Link href={`/medecin/${p.id}`} data-nom={`${p.prenom} ${p.nom}`.toLowerCase()} className={`carte-patient p-${p.statut.code}`}>
      <span className={`av ${AV[p.statut.code]}`}>{initiales(p.prenom, p.nom)}</span>
      <div className="corps">
        <b>{p.prenom} {p.nom}</b>
        <span>{detail ?? (p.derniere ? `${p.derniere.systole}/${p.derniere.diastole} · ${dateRelative(p.derniere.mesure_le)}` : "Aucune mesure")}</span>
      </div>
      <span className={`badge badge-${p.statut.code}`}>{LIBELLE_STATUT[p.statut.code]}</span>
      <Icone n="right" size={18} />
    </Link>
  );
}

