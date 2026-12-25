import { requireRole } from "@/lib/auth.js";
import { query } from "@/lib/db.js";
import { initiales, dateIso, dateRelative } from "@/lib/dates.js";
import { deconnexion, enregistrerRappels } from "@/app/actions.js";
import ActiverNotifications from "@/components/ActiverNotifications.js";
import { pushConfigure } from "@/lib/notifier.js";
import InstallLigne from "@/components/InstallLigne.js";
import Icone from "@/components/Icone.js";
import Messages from "@/components/Messages.js";
import { imc, categorieImc } from "@/lib/imc.js";
import { LIBELLE_ACTION } from "@/lib/journal.js";
import { enregistrerMorphologie, modifierDossier } from "@/app/actions.js";
import EditionProfil from "@/components/EditionProfil.js";

export const metadata = { title: "Mon profil" };
export const dynamic = "force-dynamic";

export default async function Profil({ searchParams }) {
  const user = await requireRole("patient");
  const r = await query(
    `SELECT p.antecedents, p.traitements, p.telephone, p.poids_kg, p.taille_cm, p.canal_rappel, p.rappel_push, p.rappel_email, p.suivi_debut, p.heure_matin, p.heure_soir, to_char(p.date_naissance, 'YYYY-MM-DD') AS naissance,
            m.prenom AS mp, m.nom AS mn
     FROM patient p JOIN utilisateur m ON m.id = p.medecin_id WHERE p.utilisateur_id = $1`,
    [user.id]
  );
  const p = r.rows[0];
  const valImc = imc(p.poids_kg, p.taille_cm);
  const acces = (await query(
    `SELECT j.action, j.cree_le, u.role, u.prenom, u.nom FROM journal_acces j JOIN utilisateur u ON u.id = j.utilisateur_id
     WHERE j.patient_id = $1 ORDER BY j.cree_le DESC LIMIT 8`, [user.id])).rows;
  return (
    <>
      <div className="profil-tete">
        <span className="av av-bleu av-grand">{initiales(user.prenom, user.nom)}</span>
        <div><h1>{user.prenom} {user.nom}</h1><span>Patient</span></div>
      </div>
      <section className="carte">
        <h2 style={{ marginBottom: 12 }}>Mon médecin</h2>
        <p style={{ fontWeight: 800 }}>Dr {p.mp} {p.mn}</p>
      </section>
      <Messages searchParams={searchParams} />
      <EditionProfil user={user} />
      <section className="carte">
        <h2 style={{ marginBottom: 6 }}>Mon dossier médical</h2>
        <p className="doux" style={{ marginBottom: 14 }}>Ces informations aident votre médecin à interpréter vos mesures. Vous pouvez les compléter ou les corriger à tout moment.</p>
        <form action={modifierDossier} style={{ display: "grid", gap: 12 }}>
          <div><label htmlFor="date_naissance">Date de naissance</label><input id="date_naissance" name="date_naissance" type="date" defaultValue={p.naissance || ""} max={new Date().toISOString().slice(0, 10)} autoComplete="bday" /></div>
          <div><label htmlFor="antecedents">Antécédents (diabète, problème rénal, AVC…)</label><textarea id="antecedents" name="antecedents" maxLength={2000} defaultValue={p.antecedents} /></div>
          <div><label htmlFor="traitements">Traitements habituels</label><textarea id="traitements" name="traitements" maxLength={2000} defaultValue={p.traitements} /></div>
          <button type="submit" className="btn btn-contour btn-bloc">Enregistrer mon dossier</button>
        </form>
      </section>
      <section className="carte">
        <h2 style={{ marginBottom: 6 }}>Poids et taille</h2>
        <p className="doux" style={{ marginBottom: 14 }}>Votre médecin s'en sert pour suivre votre poids et calculer votre indice de masse corporelle (IMC).</p>
        <form action={enregistrerMorphologie}>
          <div className="deux">
            <div><label htmlFor="poids">Poids (kg)</label><input id="poids" name="poids" type="text" inputMode="decimal" defaultValue={p.poids_kg ? Number(p.poids_kg) : ""} placeholder="72" /></div>
            <div><label htmlFor="taille">Taille (cm)</label><input id="taille" name="taille" type="text" inputMode="numeric" defaultValue={p.taille_cm ?? ""} placeholder="170" /></div>
          </div>
          {valImc && <p className="doux" style={{ marginTop: 10 }}>IMC : <b>{String(valImc).replace(".", ",")}</b> · {categorieImc(valImc)}</p>}
          <button type="submit" className="btn btn-contour btn-bloc" style={{ marginTop: 14 }}>Enregistrer</button>
        </form>
      </section>
      <section className="carte">
        <h2 style={{ marginBottom: 6 }}>Rappels de mesure</h2>
        <p className="doux" style={{ marginBottom: 14 }}>Pendant votre suivi, jusqu'à 4 rappels par jour tant que votre mesure n'est pas faite : à l'heure du matin, 3 heures plus tard, à l'heure du soir, puis un dernier à 21 h. Ils s'arrêtent dès que vous avez mesuré. Aucun chiffre de santé n'est envoyé par message.</p>
        {!p.suivi_debut && <p className="astuce">Votre médecin n'a pas encore démarré votre suivi : les rappels commenceront à ce moment-là.</p>}
        <form action={enregistrerRappels} className="form-rappels">
          <label className="case"><input type="checkbox" name="rappel_push" defaultChecked={p.rappel_push} /><span>Notifications sur cet appareil{pushConfigure() ? "" : " (non disponibles sur ce serveur)"}</span></label>
          <label className="case"><input type="checkbox" name="rappel_email" defaultChecked={p.rappel_email} disabled={!user.email} /><span>{user.email ? `E-mail à ${user.email}` : "E-mail : ajoutez votre adresse dans « Mes informations »"}</span></label>
          <fieldset className="choix-canal">
            <legend>Et aussi par message sur mon téléphone</legend>
            {[["aucun", "Aucun"], ["whatsapp", "WhatsApp"], ["sms", "SMS"]].map(([v, l]) => (
              <label key={v}><input type="radio" name="canal" value={v} defaultChecked={p.canal_rappel === v} /><span>{l}</span></label>
            ))}
          </fieldset>
          <label htmlFor="telephone">Numéro de téléphone</label>
          <input id="telephone" name="telephone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+229 01 00 00 00 00" defaultValue={p.telephone || ""} />
          <div className="deux">
            <div><label htmlFor="heure_matin">Rappel du matin</label><input id="heure_matin" name="heure_matin" type="time" defaultValue={p.heure_matin} required /></div>
            <div><label htmlFor="heure_soir">Rappel du soir</label><input id="heure_soir" name="heure_soir" type="time" defaultValue={p.heure_soir} required /></div>
          </div>
          <label className="case"><input type="checkbox" name="consentement_rappels" defaultChecked={p.canal_rappel !== "aucun"} /><span>J'accepte de recevoir ces rappels par message sur mon téléphone.</span></label>
          <button type="submit" className="btn btn-plein">Enregistrer</button>
        </form>
      </section>
      {pushConfigure() && (
        <section className="carte">
          <h2 style={{ marginBottom: 8 }}>Notifications</h2>
          <ActiverNotifications clePublique={process.env.VAPID_PUBLIC_KEY} />
        </section>
      )}
      <InstallLigne />
      <section className="carte">
        <h2 style={{ marginBottom: 6 }}>Tensiomètre connecté</h2>
        <p className="doux" style={{ margin: "0 0 12px" }}>Bientôt : votre tensiomètre ou bracelet gonflable compatible Bluetooth enverra directement vos valeurs, sans ressaisie.</p>
        <button type="button" className="btn btn-contour btn-bloc" disabled aria-disabled="true">Connecter un appareil (bientôt disponible)</button>
        <p className="champ-aide" style={{ marginTop: 8 }}>En attendant, saisissez vos mesures à la main : elles sont analysées de la même façon.</p>
      </section>

      <section className="carte">
        <h2 style={{ marginBottom: 6 }}>Qui a consulté mon dossier</h2>
        {acces.length === 0 ? <p className="doux">Aucun accès pour le moment.</p> : (
          <ul className="liste-acces">
            {acces.map((a, i) => (
              <li key={i}><b>{a.role === "medecin" ? "Dr " : ""}{a.prenom} {a.nom}</b> {LIBELLE_ACTION[a.action] ?? a.action}<small>{dateRelative(a.cree_le)}</small></li>
            ))}
          </ul>
        )}
      </section>
      <form action={deconnexion}>
        <button type="submit" className="btn btn-sortie btn-bloc"><Icone n="out" size={20} /> Se déconnecter</button>
      </form>
    </>
  );
}
