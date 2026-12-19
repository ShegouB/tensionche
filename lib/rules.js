// Règles d'alerte du MVP. Les seuils par défaut sont des exemples à valider avec le cardiologue.
export const SEUILS_DEFAUT = {
  seuil_sys_orange: 140,
  seuil_dia_orange: 90,
  seuil_sys_rouge: 180,
  seuil_dia_rouge: 110,
};

// Retourne un message d'erreur, ou null si la saisie est plausible.
export function validerMesure({ systole, diastole, pouls }) {
  if (!Number.isInteger(systole) || !Number.isInteger(diastole)) {
    return "Saisissez la tension systolique et la tension diastolique en chiffres entiers.";
  }
  if (systole < 60 || systole > 260) {
    return "La tension systolique doit être comprise entre 60 et 260 mmHg. Vérifiez votre saisie.";
  }
  if (diastole < 30 || diastole > 160) {
    return "La tension diastolique doit être comprise entre 30 et 160 mmHg. Vérifiez votre saisie.";
  }
  if (diastole >= systole) {
    return "La systolique (le premier chiffre) doit être plus grande que la diastolique. Vérifiez votre saisie.";
  }
  if (pouls !== null && (!Number.isInteger(pouls) || pouls < 30 || pouls > 220)) {
    return "Le pouls doit être compris entre 30 et 220 battements par minute.";
  }
  return null;
}

export function niveauMesure({ systole, diastole, symptomes }, seuils) {
  if (symptomes) return "rouge";
  if (systole >= seuils.seuil_sys_rouge || diastole >= seuils.seuil_dia_rouge) return "rouge";
  if (systole >= seuils.seuil_sys_orange || diastole >= seuils.seuil_dia_orange) return "orange";
  return "vert";
}

export const MESSAGES = {
  vert: {
    titre: "Tension dans la cible",
    texte: "Bravo, votre mesure est enregistrée. Continuez à mesurer et à prendre votre traitement régulièrement.",
  },
  orange: {
    titre: "Tension un peu élevée",
    texte:
      "Votre mesure est enregistrée. Reposez-vous cinq minutes, assis, puis refaites la mesure. Si la tension reste élevée plusieurs jours, votre médecin sera prévenu.",
  },
  rouge: {
    titre: "Valeur très élevée ou symptômes",
    texte:
      "Votre mesure est enregistrée et votre médecin voit l'alerte. Asseyez-vous au calme et contactez sans attendre votre médecin ou les urgences. Ne comptez pas sur cette application en cas de malaise.",
  },
};

export const LIBELLE_NIVEAU = { vert: "Dans la cible", orange: "Un peu élevée", rouge: "Très élevée" };
