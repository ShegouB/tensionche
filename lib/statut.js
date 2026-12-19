// Statut d'un patient pour la liste du médecin, calculé sur ses mesures des 14 derniers jours
// (triées de la plus récente à la plus ancienne).
export const ORDRE_STATUT = { rouge: 0, relance: 1, orange: 2, vert: 3 };
export const LIBELLE_STATUT = {
  rouge: "Alerte",
  relance: "À relancer",
  orange: "À surveiller",
  vert: "Stable",
};

const H = 3600 * 1000;

export function statutPatient(mesures, now = new Date()) {
  const t = now.getTime();
  const derniere = mesures[0];

  if (mesures.some((m) => m.niveau === "rouge" && t - new Date(m.mesure_le).getTime() <= 24 * H)) {
    return { code: "rouge", raison: "Valeur très élevée ou symptômes signalés dans les dernières 24 h" };
  }
  if (!derniere || t - new Date(derniere.mesure_le).getTime() > 48 * H) {
    return { code: "relance", raison: "Aucune mesure depuis plus de 48 h" };
  }
  const elevees = mesures.filter(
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
