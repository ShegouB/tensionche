import { query } from "./db.js";
import { TZ } from "./dates.js";
import { envoyerMessage } from "./messagerie.js";
import { envoyerCourriel } from "./courriel.js";
import { notifier } from "./notifier.js";
import { calculerSeries } from "./series.js";

// Rappels « façon Duolingo » : jusqu'à 4 par jour, tant qu'aucune mesure n'a été saisie ce jour-là.
//   1. à l'heure du matin choisie par le patient (8 h par défaut) : invitation
//   2. 3 h plus tard : « ne perdez pas votre série »
//   3. à l'heure du soir choisie (17 h par défaut) : « il reste quelques heures »
//   4. à 21 h, 3 h avant la fin de la journée (au plus tôt 1 h après le rappel 3) : dernière chance
// Si la veille s'est terminée sans mesure, le premier rappel du jour annonce « vous avez raté votre mesure d'hier ».
// Seuls les patients dont le médecin a démarré le suivi (et ne l'a pas arrêté) reçoivent des rappels.
// Canaux : notification push, e-mail, WhatsApp ou SMS, selon les choix du patient.
const DECALAGE_ETAPE_2 = 180;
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

// Heures (en minutes depuis minuit) des 4 rappels d'un patient.
export function horairesRappels(heureMatin, heureSoir) {
  const t1 = enMinutes(heureMatin) ?? 8 * 60;
  const t2 = Math.min(t1 + DECALAGE_ETAPE_2, 20 * 60);
  const t3 = Math.min(Math.max(enMinutes(heureSoir) ?? 17 * 60, t2 + 60), 22 * 60);
  const t4 = Math.min(Math.max(21 * 60, t3 + 60), 23 * 60 + 30); // 3 h avant minuit
  return [t1, t2, t3, t4];
}

// Nombre de jours consécutifs avec mesure, avant aujourd'hui.
function serieAvant(dates, maintenant) {
  const jours = new Set(dates.map((d) => local(new Date(d)).jour));
  let n = 0;
  for (let k = 1; k < 400; k++) {
    const j = local(new Date(maintenant.getTime() - k * 86400000)).jour;
    if (!jours.has(j)) break;
    n++;
  }
  return n;
}

// sans : nombre de jours de suite sans mesure jusqu'à hier. manque : true si le message doit annoncer la mesure ratée d'hier.
export function contenuRappel(prenom, etape, serie, sans = 0, manque = false) {
  const jours = `${serie} jour${serie > 1 ? "s" : ""}`;
  if (manque && sans > 0) {
    return {
      titre: "Vous avez raté votre mesure d'hier",
      texte: sans > 1
        ? `${prenom}, cela fait ${sans} jours sans mesure. Mesurez aujourd'hui pour reprendre votre suivi.`
        : `${prenom}, aucune mesure hier. Mesurez aujourd'hui pour relancer votre série.`,
    };
  }
  if (etape === 1) {
    return {
      titre: "Votre mesure du jour vous attend",
      texte: serie > 0
        ? `${prenom}, votre série de ${jours} continue aujourd'hui. Installez-vous 5 minutes, puis mesurez.`
        : `${prenom}, c'est l'heure de mesurer votre tension. Installez-vous 5 minutes, assis, puis mesurez.`,
    };
  }
  if (etape === 2) {
    return {
      titre: serie > 0 ? "Ne perdez pas votre série !" : "Il manque encore votre mesure",
      texte: serie > 0
        ? `${prenom}, votre série de ${jours} est en jeu. Une mesure, deux minutes, et elle continue.`
        : `${prenom}, deux minutes suffisent. Votre médecin compte sur vos mesures.`,
    };
  }
  if (etape === 3) {
    return {
      titre: "Il reste quelques heures",
      texte: serie > 0
        ? `${prenom}, votre série de ${jours} se joue aujourd'hui. Pensez à mesurer avant ce soir.`
        : `${prenom}, la journée avance : pensez à mesurer votre tension avant ce soir.`,
    };
  }
  return {
    titre: "Dernière chance aujourd'hui",
    texte: serie > 0
      ? `${prenom}, il reste 3 heures : sans mesure avant minuit, votre série de ${jours} repart à zéro.`
      : `${prenom}, il reste 3 heures. Mesurez votre tension avant de dormir.`,
  };
}

const gravite = ["echec", "aucun_canal", "simule", "envoye"];
const meilleur = (statuts) => statuts.reduce((a, b) => (gravite.indexOf(b) > gravite.indexOf(a) ? b : a), "aucun_canal");

// Parcourt les patients suivis et envoie les rappels dus. À appeler régulièrement (toutes les 10 à 15 minutes).
export async function traiterRappels(maintenant = new Date()) {
  const { jour, min } = local(maintenant);
  const debutJour = new Date(maintenant.getTime() - min * 60000);
  const bilan = { jour, envoyes: 0, simules: 0, echecs: 0, alertesOubli: 0 };
  const lien = process.env.APP_URL ? `${process.env.APP_URL.replace(/\/$/, "")}/patient/saisie` : "";

  const patients = (
    await query(
      `SELECT p.utilisateur_id AS id, p.medecin_id, p.telephone, p.canal_rappel, p.heure_matin, p.heure_soir,
              p.rappel_push, p.rappel_email, p.suivi_debut, u.prenom, u.nom, u.email,
              (SELECT max(mesure_le) FROM mesure m WHERE m.patient_id = p.utilisateur_id) AS derniere
       FROM patient p JOIN utilisateur u ON u.id = p.utilisateur_id AND u.actif
       WHERE p.suivi_debut IS NOT NULL AND p.suivi_fin IS NULL AND p.suivi_debut <= $1`,
      [maintenant]
    )
  ).rows;

  for (const p of patients) {
    // 1. Rappels du jour, tant qu'aucune mesure n'a été faite aujourd'hui
    const fait = await query("SELECT 1 FROM mesure WHERE patient_id = $1 AND mesure_le >= $2 AND mesure_le <= $3 LIMIT 1", [p.id, debutJour, maintenant]);
    if (!fait.rows.length) {
      const horaires = horairesRappels(p.heure_matin, p.heure_soir);
      const dues = [];
      horaires.forEach((t, i) => {
        const instant = new Date(debutJour.getTime() + t * 60000);
        if (t <= min && instant >= new Date(p.suivi_debut)) dues.push(i + 1);
      });
      const nouvelles = [];
      for (const etape of dues) {
        const claim = await query(
          `INSERT INTO rappel_envoi (patient_id, jour, creneau, etape, canal) VALUES ($1, $2, 'jour', $3, 'multi')
           ON CONFLICT DO NOTHING RETURNING id`,
          [p.id, jour, etape]
        );
        if (claim.rows.length) nouvelles.push({ etape, id: claim.rows[0].id });
      }
      if (nouvelles.length) {
        // Si le planificateur a pris du retard, on n'envoie que le rappel le plus récent (pas de rafale).
        const dernier = nouvelles[nouvelles.length - 1];
        for (const n of nouvelles.slice(0, -1)) await query("UPDATE rappel_envoi SET statut = 'ignore' WHERE id = $1", [n.id]);

        const recentes = await query("SELECT mesure_le FROM mesure WHERE patient_id = $1 AND mesure_le >= $2", [p.id, new Date(maintenant.getTime() - 400 * 86400000)]);
        const datesMesures = recentes.rows.map((r) => r.mesure_le);
        const serie = serieAvant(datesMesures, maintenant);
        const { sans } = calculerSeries(datesMesures, p.suivi_debut, null, maintenant);
        // La mesure ratée d'hier n'est annoncée qu'une fois (un seul message pour la journée de la veille).
        const claimManque = sans > 0
          ? await query("INSERT INTO rappel_envoi (patient_id, jour, creneau, etape, canal, statut) VALUES ($1, $2, 'manque', 1, 'multi', 'envoye') ON CONFLICT DO NOTHING RETURNING id", [p.id, jour])
          : { rows: [] };
        const manque = claimManque.rows.length > 0;
        const { titre, texte } = contenuRappel(p.prenom, dernier.etape, serie, sans, manque);

        const resultats = {};
        // Notification dans l'application, et push si le patient l'accepte et a activé les notifications
        const n = await notifier(p.id, { type: "rappel", titre, texte, lien: "/patient/saisie", tag: "rappel-mesure", push: p.rappel_push });
        if (p.rappel_push) resultats.push = n.push > 0 ? "envoye" : "aucun_canal";
        // E-mail
        if (p.rappel_email && p.email) {
          resultats.email = (await envoyerCourriel({ a: p.email, sujet: titre, texte, lien })).statut;
        }
        // WhatsApp ou SMS
        if (p.canal_rappel !== "aucun" && p.telephone) {
          resultats[p.canal_rappel] = (await envoyerMessage({ canal: p.canal_rappel, telephone: p.telephone, texte: `${texte}${lien ? ` ${lien}` : ""}` })).statut;
        }
        const statut = meilleur(Object.values(resultats));
        await query("UPDATE rappel_envoi SET statut = $1, detail = $2 WHERE id = $3", [
          statut, Object.entries(resultats).map(([k, v]) => `${k}:${v}`).join(", ") || "aucun canal actif", dernier.id,
        ]);
        if (statut === "envoye") bilan.envoyes++;
        else if (statut === "simule") bilan.simules++;
        else if (statut === "echec") bilan.echecs++;
      }
    }

    // 2. Plusieurs oublis de suite : alerte au médecin, une fois par jour
    const debutSuivi = new Date(p.suivi_debut);
    const ref = p.derniere && new Date(p.derniere) > debutSuivi ? new Date(p.derniere) : debutSuivi;
    if (min >= HEURE_ALERTE_OUBLI && maintenant - ref >= HEURES_OUBLI * 3600 * 1000) {
      const deja = await query(
        "SELECT 1 FROM notification WHERE utilisateur_id = $1 AND type = 'oubli' AND lien = $2 AND cree_le >= $3 LIMIT 1",
        [p.medecin_id, `/medecin/${p.id}`, debutJour]
      );
      if (!deja.rows.length) {
        const jours = Math.floor((maintenant - ref) / 86400000);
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
