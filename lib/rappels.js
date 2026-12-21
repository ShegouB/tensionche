import { query } from "./db.js";
import { TZ } from "./dates.js";
import { envoyerMessage } from "./messagerie.js";
import { notifier } from "./notifier.js";

const MIN_RELANCE = 180; // seconde relance 3 h après l'heure prévue
const HEURES_OUBLI = 72; // alerte au médecin après 72 h sans mesure
const HEURE_ALERTE_OUBLI = 9 * 60;

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
function local(d) {
  const o = Object.fromEntries(fmt.formatToParts(d).map((p) => [p.type, p.value]));
  return { jour: `${o.year}-${o.month}-${o.day}`, min: Number(o.hour) * 60 + Number(o.minute) };
}
const enMinutes = (hhmm) => {
  const m = /^(\d{2}):(\d{2})$/.exec(hhmm || "");
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

function messageRappel(prenom, creneau, etape) {
  const lien = process.env.APP_URL ? ` ${process.env.APP_URL}` : "";
  const moment = creneau === "matin" ? "ce matin" : "ce soir";
  if (etape === 1) {
    return `Bonjour ${prenom}, c'est l'heure de mesurer votre tension (${creneau}). Reposez-vous 5 minutes, assis, puis saisissez la mesure sur TensionTché.${lien}`;
  }
  return `${prenom}, vous n'avez pas encore saisi votre tension ${moment}. Cela ne prend que deux minutes, votre médecin compte sur vos mesures.${lien}`;
}

// Parcourt les patients et envoie les rappels dus. À appeler régulièrement (toutes les 10 à 15 minutes).
export async function traiterRappels(maintenant = new Date()) {
  const { jour, min } = local(maintenant);
  const bilan = { jour, envoyes: 0, simules: 0, echecs: 0, alertesOubli: 0 };

  const patients = (
    await query(
      `SELECT p.utilisateur_id AS id, p.medecin_id, p.telephone, p.canal_rappel, p.heure_matin, p.heure_soir,
              p.consentement_le, u.prenom, u.nom,
              (SELECT max(mesure_le) FROM mesure m WHERE m.patient_id = p.utilisateur_id) AS derniere
       FROM patient p JOIN utilisateur u ON u.id = p.utilisateur_id AND u.actif`
    )
  ).rows;

  for (const p of patients) {
    // 1. Rappels et relances
    if (p.canal_rappel !== "aucun" && p.telephone) {
      const matin = enMinutes(p.heure_matin);
      const soir = enMinutes(p.heure_soir);
      const creneaux = [
        ["matin", matin, soir ?? 1439],
        ["soir", soir, 1439],
      ];
      for (const [nom, debut, fin] of creneaux) {
        if (debut === null || min < debut || min >= fin) continue;
        const debutInstant = new Date(maintenant.getTime() - (min - debut) * 60000);
        const fait = await query("SELECT 1 FROM mesure WHERE patient_id = $1 AND mesure_le >= $2 LIMIT 1", [
          p.id,
          new Date(debutInstant.getTime() - 60 * 60000),
        ]);
        if (fait.rows.length) continue;
        const etapes = [1];
        if (min >= debut + MIN_RELANCE) etapes.push(2);
        for (const etape of etapes) {
          const claim = await query(
            `INSERT INTO rappel_envoi (patient_id, jour, creneau, etape, canal) VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT DO NOTHING RETURNING id`,
            [p.id, jour, nom, etape, p.canal_rappel]
          );
          if (!claim.rows.length) continue;
          const r = await envoyerMessage({
            canal: p.canal_rappel,
            telephone: p.telephone,
            texte: messageRappel(p.prenom, nom, etape),
          });
          await query("UPDATE rappel_envoi SET statut = $1, detail = $2 WHERE id = $3", [r.statut, r.detail, claim.rows[0].id]);
          if (r.statut === "envoye") bilan.envoyes++;
          else if (r.statut === "simule") bilan.simules++;
          else bilan.echecs++;
        }
      }
    }

    // 2. Plusieurs oublis de suite : alerte au médecin, une fois par jour
    const ref = p.derniere ?? p.consentement_le;
    if (min >= HEURE_ALERTE_OUBLI && maintenant - new Date(ref) >= HEURES_OUBLI * 3600 * 1000) {
      const debutJour = new Date(maintenant.getTime() - min * 60000);
      const deja = await query(
        "SELECT 1 FROM notification WHERE utilisateur_id = $1 AND type = 'oubli' AND lien = $2 AND cree_le >= $3 LIMIT 1",
        [p.medecin_id, `/medecin/${p.id}`, debutJour]
      );
      if (!deja.rows.length) {
        const jours = Math.floor((maintenant - new Date(ref)) / 86400000);
        await notifier(p.medecin_id, {
          type: "oubli",
          titre: `${p.prenom} ${p.nom} ne mesure plus`,
          texte: `Aucune mesure depuis ${jours} jours. Pensez à appeler le patient.`,
          lien: `/medecin/${p.id}`,
        });
        bilan.alertesOubli++;
      }
    }
  }
  return bilan;
}
