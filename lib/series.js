import { TZ } from "./dates.js";

const fmt = new Intl.DateTimeFormat("fr-CA", { timeZone: TZ });
export const cleJour = (d) => fmt.format(new Date(d)); // AAAA-MM-JJ dans le fuseau de l'application

// Séries de jours d'un patient.
//  - avec : jours de suite avec au moins une mesure (aujourd'hui ou hier compris)
//  - sans : jours complets de suite SANS mesure jusqu'à hier, depuis le début du suivi (0 si une mesure a été faite aujourd'hui)
//  - jours : les 7 derniers jours, état de chacun : fait, manque, aujourdhui (pas encore de mesure) ou avant (hors suivi)
// Un jour sans mesure n'est « manqué » que pendant le suivi démarré par le médecin.
export function calculerSeries(dates, suiviDebut, suiviFin = null, maintenant = new Date()) {
  const faits = new Set(dates.map(cleJour));
  const debut = suiviDebut ? cleJour(suiviDebut) : null;
  const fin = suiviFin ? cleJour(suiviFin) : null;
  const suivi = (cle) => Boolean(debut) && cle >= debut && (!fin || cle <= fin);
  const jourDe = (i) => cleJour(new Date(maintenant.getTime() - i * 86400000));

  const jours = Array.from({ length: 7 }, (_, k) => {
    const i = 6 - k, cle = jourDe(i);
    let etat = "avant";
    if (faits.has(cle)) etat = "fait";
    else if (i === 0) etat = suivi(cle) ? "aujourdhui" : "avant";
    else if (suivi(cle)) etat = "manque";
    return { cle, etat };
  });

  let avec = 0;
  let i = faits.has(jourDe(0)) ? 0 : 1;
  while (faits.has(jourDe(i)) && i < 800) { avec++; i++; }

  let sans = 0;
  if (!faits.has(jourDe(0))) {
    for (let j = 1; j < 800 && suivi(jourDe(j)) && !faits.has(jourDe(j)); j++) sans++;
  }
  return { avec, sans, jours };
}
