import Link from "next/link";
import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import Stepper from "@/components/Stepper.js";
import BoutonEnvoi from "@/components/BoutonEnvoi.js";
import Messages from "@/components/Messages.js";
import Icone from "@/components/Icone.js";
import { saisirMesure } from "@/app/actions.js";

export const metadata = { title: "Saisir ma mesure" };
export const dynamic = "force-dynamic";

export default async function Saisie({ searchParams }) {
  const user = await requireRole("patient");
  const r = await query("SELECT systole, diastole FROM mesure WHERE patient_id = $1 ORDER BY mesure_le DESC LIMIT 1", [user.id]);
  const d = r.rows[0];

  return (
    <>
      <div className="entete-page">
        <Link href="/patient" className="btn-icone" aria-label="Retour"><Icone n="back" size={20} /></Link>
        <div className="texte"><h1>Ma mesure</h1></div>
      </div>
      <Messages searchParams={searchParams} />
      <div className="astuce">
        <Icone n="clock" size={22} />
        Assis, dos soutenu, bras à hauteur du cœur. Mesurez après 5 minutes de repos.
      </div>
      <form action={saisirMesure} style={{ display: "grid", gap: 14 }}>
        <div className="steppers">
          <Stepper id="systole" name="systole" label="Systole" aide="le chiffre du haut" min={60} max={260} depart={d?.systole ?? 120} actif />
          <Stepper id="diastole" name="diastole" label="Diastole" aide="le chiffre du bas" min={30} max={160} depart={d?.diastole ?? 80} />
        </div>
        <div className="ligne-champ">
          <label htmlFor="pouls"><Icone n="pulse" size={22} /> Pouls <span className="champ-aide">(facultatif)</span></label>
          <input id="pouls" name="pouls" type="number" inputMode="numeric" min="30" max="220" placeholder="72" />
        </div>
        <label className="interrupteur" htmlFor="traitement_pris">
          <span>J'ai pris mon traitement aujourd'hui</span>
          <input id="traitement_pris" name="traitement_pris" type="checkbox" />
          <span className="piste" aria-hidden="true" />
        </label>
        <div className="bloc-symptomes">
          <label className="interrupteur" htmlFor="symptomes_oui">
            <span>J'ai des symptômes<small>maux de tête forts, vertiges, douleur dans la poitrine, vision trouble…</small></span>
            <input id="symptomes_oui" name="symptomes_oui" type="checkbox" />
            <span className="piste" aria-hidden="true" />
          </label>
          <div className="precisions">
            <label htmlFor="symptomes" style={{ marginTop: 0 }}>Précisions <span className="champ-aide">(facultatif)</span></label>
            <input id="symptomes" name="symptomes" type="text" maxLength={500} />
          </div>
        </div>
        <div className="bas-fixe">
          <BoutonEnvoi attente="Enregistrement…">Enregistrer ma mesure</BoutonEnvoi>
        </div>
      </form>
    </>
  );
}
