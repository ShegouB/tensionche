// Classification de la tension d'un adulte non traité, d'après le tableau fourni par le Dr Didagbe
// (recommandations ESC 2024). À faire valider par un médecin avant tout usage réel.
// Règle d'or : si la systolique et la diastolique ne sont pas dans la même catégorie, on affiche la plus grave.

export const LIEUX = { cabinet: "Au cabinet / chez le médecin", domicile: "À domicile" };

export const CATEGORIES = {
  normale: {
    rang: 0, couleur: "vert", titre: "Non élevée",
    message: "Tension normale. Contrôlez régulièrement.",
  },
  elevee: {
    rang: 1, couleur: "orange", titre: "Tension élevée",
    message: "Améliorez votre hygiène de vie (moins de sel, activité physique) et surveillez votre tension.",
  },
  suspectee: {
    rang: 2, couleur: "rouge", titre: "Hypertension suspectée",
    message: "Faites un suivi sur 3 jours et consultez un médecin.",
  },
  urgence: {
    rang: 3, couleur: "urgence", titre: "Urgence",
    message: "Consultez en urgence immédiatement.",
  },
};

// Seuils de chaque catégorie, par lieu de mesure. Valeurs : [élevée, suspectée, urgence].
const SEUILS = {
  cabinet: { sys: [120, 140, 180], dia: [70, 90, 120] },
  domicile: { sys: [120, 135, 180], dia: [70, 85, 120] },
};

function rangDe(valeur, [elevee, suspectee, urgence]) {
  if (valeur >= urgence) return 3;
  if (valeur >= suspectee) return 2;
  if (valeur >= elevee) return 1;
  return 0;
}
const PAR_RANG = ["normale", "elevee", "suspectee", "urgence"];

export function validerSaisie(systole, diastole) {
  if (!Number.isInteger(systole) || !Number.isInteger(diastole)) return "Saisissez les deux chiffres de la tension.";
  if (systole < 60 || systole > 260) return "La systolique doit être comprise entre 60 et 260 mmHg. Vérifiez votre saisie.";
  if (diastole < 30 || diastole > 160) return "La diastolique doit être comprise entre 30 et 160 mmHg. Vérifiez votre saisie.";
  if (diastole >= systole) return "La diastolique (chiffre du bas) doit être inférieure à la systolique (chiffre du haut). Vérifiez votre saisie.";
  return null;
}

// signeAlerte : la personne a coché « J'ai un signe d'alerte » → urgence directe.
export function classer({ systole, diastole, lieu, signeAlerte = false }) {
  const seuils = SEUILS[lieu] || SEUILS.cabinet;
  const rang = signeAlerte ? 3 : Math.max(rangDe(systole, seuils.sys), rangDe(diastole, seuils.dia));
  const code = PAR_RANG[rang];
  return { code, ...CATEGORIES[code], parSigne: signeAlerte && rangDe(systole, seuils.sys) < 3 && rangDe(diastole, seuils.dia) < 3 };
}

// Suivi sur 3 jours à domicile : moyenne de toutes les mesures, classée avec les seuils « domicile ».
export function moyenneSuivi(mesures) {
  const n = mesures.length;
  if (!n) return null;
  const moy = (k) => Math.round(mesures.reduce((s, m) => s + m[k], 0) / n);
  const systole = moy("systole"), diastole = moy("diastole");
  return { systole, diastole, n, ...classer({ systole, diastole, lieu: "domicile" }) };
}
