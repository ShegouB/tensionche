import { requireRole } from "@/lib/auth.js";
import { listerPatients } from "@/lib/medecin.js";
import { CartePatient } from "@/components/CartePatient.js";

export const metadata = { title: "Alertes" };
export const dynamic = "force-dynamic";

export default async function Alertes() {
  const user = await requireRole("medecin");
  const patients = (await listerPatients(user.id)).filter((p) => !["vert","arrete","attente"].includes(p.statut.code));
  return (
    <>
      <div className="entete-page"><div className="texte"><h1>Alertes</h1><div className="sous">Patients à traiter, du plus urgent au moins urgent</div></div></div>
      {patients.length === 0 ? (
        <p className="carte vide">Aucune alerte : tous vos patients sont stables.</p>
      ) : (
        patients.map((p) => <CartePatient key={p.id} p={p} detail={p.statut.raison} />)
      )}
    </>
  );
}
