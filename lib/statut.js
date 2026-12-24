// Statut d'un patient pour la liste du médecin, calculé sur ses mesures des 14 derniers jours
// (triées de la plus récente à la plus ancienne) et sur l'état de son suivi.
export const ORDRE_STATUT = { rouge: 0, attente: 1, relance: 2, orange: 3, vert: 4, arrete: 5 };
export const LIBELLE_STATUT = {
  rouge: "Alerte",
  attente: "En attente de suivi",
  relance: "À relancer",
  orange: "À surveiller",
  vert: "Stable",
  arrete: "Suivi arrêté",
};

const H = 3600 * 1000;

// suivi : { debut, fin } (dates ou null). Sans suivi démarré par le médecin, aucune mesure n'est attendue.
export function etatSuivi(suivi) {
  if (!suivi?.debut) return "attente";
  if (suivi.fin) return "arrete";
  return "actif";
}

export function statutPatient(mesures, now = new Date(), suivi = { debut: new Date(0), fin: null }) {
  const t = now.getTime();
  const etat = etatSuivi(suivi);
  if (etat === "attente") return { code: "attente", raison: "Le médecin n'a pas encore démarré le suivi" };
  if (etat === "arrete") return { code: "arrete", raison: "Suivi arrêté par le médecin" };

  const debut = new Date(suivi.debut).getTime();
  const depuisDebut = mesures.filter((m) => new Date(m.mesure_le).getTime() >= debut);
  const derniere = depuisDebut[0];

  if (mesures.some((m) => m.niveau === "rouge" && t - new Date(m.mesure_le).getTime() <= 24 * H)) {
    return { code: "rouge", raison: "Valeur très élevée ou symptômes signalés dans les dernières 24 h" };
  }
  // Le délai se compte depuis la dernière mesure, ou à défaut depuis le début du suivi (jamais depuis la création du compte).
  const ref = derniere ? new Date(derniere.mesure_le).getTime() : debut;
  if (t - ref > 48 * H) {
    return { code: "relance", raison: derniere ? "Aucune mesure depuis plus de 48 h" : "Aucune mesure depuis le début du suivi (plus de 48 h)" };
  }
  if (!derniere) return { code: "vert", raison: "Suivi démarré, première mesure attendue" };
  const elevees = depuisDebut.filter(
    (m) => m.niveau !== "vert" && t - new Date(m.mesure_le).getTime() <= 72 * H
  ).length;
  if (elevees >= 2) {
    return { code: "orange", raison: "Tension élevée sur plusieurs mesures des 3 derniers jours" };
  }
  if (derniere.niveau === "orange") {
    return { code: "orange", raison: "Dernière mesure un peu élevée" };
  }
  return { code: "vert", raison: "Mesures dans la cible" };
}
