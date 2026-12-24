import Link from "next/link";
import { PERIODES, libellePeriode } from "@/lib/periode.js";

export default function Periode({ base, courante }) {
  return (
    <span className="periode" role="group" aria-label="Période">
      {PERIODES.map((p) => (
        <Link key={p} href={`${base}?p=${p}`} className={p === courante ? "on" : ""} aria-current={p === courante ? "true" : undefined} scroll={false}>
          {libellePeriode(p)}
        </Link>
      ))}
    </span>
  );
}
