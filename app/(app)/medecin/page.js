import Link from "next/link";
import { requireRole } from "@/lib/auth.js";
import { listerPatients } from "@/lib/medecin.js";
import { dateRelative, dateLongue, initiales } from "@/lib/dates.js";
import { LIBELLE_STATUT } from "@/lib/statut.js";
import Messages from "@/components/Messages.js";
import Icone from "@/components/Icone.js";

export const metadata = { title: "Mes patients" };
export const dynamic = "force-dynamic";

import { CartePatient, AV } from "@/components/CartePatient.js";

export default async function EspaceMedecin({ searchParams }) {
  const user = await requireRole("medecin");
  const tous = await listerPatients(user.id);
  const q = (typeof searchParams?.q === "string" ? searchParams.q : "").trim().toLowerCase();
  const f = ["alerte", "relancer"].includes(searchParams?.f) ? searchParams.f : "tous";

  const compte = (c) => tous.filter((p) => p.statut.code === c).length;
  let liste = tous;
  if (f === "alerte") liste = liste.filter((p) => p.statut.code === "rouge" || p.statut.code === "orange");
  if (f === "relancer") liste = liste.filter((p) => p.statut.code === "relance");
  if (q) liste = liste.filter((p) => `${p.prenom} ${p.nom}`.toLowerCase().includes(q));
  const prioritaires = tous.filter((p) => p.statut.code === "rouge" || p.statut.code === "orange");
  const attention = prioritaires.length + compte("relance");
  const lien = (cle) => `/medecin?${new URLSearchParams({ ...(q ? { q } : {}), ...(cle !== "tous" ? { f: cle } : {}) })}`;

  return (
    <>
      <div className="entete-page">
        <div className="texte">
          <h1>Bonjour, Dr {user.nom}</h1>
          <div className="sous">{dateLongue()} · {attention === 0 ? "aucun patient ne demande votre attention" : `${attention} patient${attention > 1 ? "s" : ""} demande${attention > 1 ? "nt" : ""} votre attention`}</div>
        </div>
      </div>
      <Messages searchParams={searchParams} />

      {tous.length === 0 ? (
        <section className="carte">
          <p className="vide">
            Aucun patient n'est rattaché à votre compte pour l'instant. Vos patients vous choisissent dans la liste des
            médecins lors de leur inscription.
          </p>
        </section>
      ) : (
        <>
          <div className="kpis">
            <div className="kpi kpi-rouge"><b>{compte("rouge")}</b><span>en alerte</span></div>
            <div className="kpi kpi-orange"><b>{compte("orange")}</b><span>à surveiller</span></div>
            <div className="kpi kpi-relance"><b>{compte("relance")}</b><span>à relancer</span></div>
            <div className="kpi kpi-vert"><b>{compte("vert")}</b><span>stables</span></div>
          </div>

          <div className="sous-titre-page">À traiter en priorité</div>
          {prioritaires.length === 0 ? (
            <p className="carte vide">Aucune alerte : tous vos patients sont stables ou à relancer.</p>
          ) : (
            prioritaires.map((p) => <CartePatient key={p.id} p={p} detail={p.statut.raison} />)
          )}

          <div className="carte-tete" style={{ marginTop: 8, marginBottom: 0 }}>
            <span className="sous-titre-page">Tous mes patients ({tous.length})</span>
          </div>
          <form className="recherche" action="/medecin" role="search">
            {f !== "tous" && <input type="hidden" name="f" value={f} />}
            <input type="text" name="q" defaultValue={q} placeholder="Rechercher un patient" aria-label="Rechercher un patient" />
            <button type="submit" aria-label="Rechercher"><Icone n="search" size={20} /></button>
          </form>
          <div className="filtres" role="group" aria-label="Filtrer">
            <Link href={lien("tous")} className={f === "tous" ? "on" : ""}>Tous</Link>
            <Link href={lien("alerte")} className={f === "alerte" ? "on" : ""}>En alerte</Link>
            <Link href={lien("relancer")} className={f === "relancer" ? "on" : ""}>À relancer</Link>
          </div>

          {liste.length === 0 ? (
            <p className="carte vide">Aucun patient ne correspond.</p>
          ) : (
            <>
              <div className="vue-etroite" style={{ display: undefined }}>
                <div style={{ display: "grid", gap: 10 }}>
                  {liste.map((p) => <CartePatient key={p.id} p={p} />)}
                </div>
              </div>
              <section className="carte vue-large">
                <table className="table">
                  <thead>
                    <tr><th>Patient</th><th>Statut</th><th>Dernière tension</th><th>Mesurée</th><th>Mesures 7 j</th><th>Traitement</th></tr>
                  </thead>
                  <tbody>
                    {liste.map((p) => (
                      <tr key={p.id}>
                        <td><Link href={`/medecin/${p.id}`} className="nom"><span className={`av ${AV[p.statut.code]}`}>{initiales(p.prenom, p.nom)}</span>{p.prenom} {p.nom}</Link></td>
                        <td><span className={`badge badge-${p.statut.code}`}>{LIBELLE_STATUT[p.statut.code]}</span></td>
                        <td><b>{p.derniere ? `${p.derniere.systole}/${p.derniere.diastole}` : "—"}</b></td>
                        <td className="doux">{p.derniere ? dateRelative(p.derniere.mesure_le) : "—"}</td>
                        <td>{p.sept.n}</td>
                        <td>{p.sept.n ? `${p.sept.pris}/${p.sept.n}` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}
