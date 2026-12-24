// Signes d'alerte : terme médical + formulation courante, pour être compris de tous.
// Liste proposée à partir des complications aiguës de l'HTA ; à faire valider par des médecins.
export const SYMPTOMES = [
  { id: "cephalees", medical: "Céphalées intenses", courant: "maux de tête très forts, inhabituels" },
  { id: "thoracique", medical: "Douleur thoracique", courant: "douleur ou serrement dans la poitrine" },
  { id: "dyspnee", medical: "Dyspnée", courant: "essoufflement, difficulté à respirer" },
  { id: "visuels", medical: "Troubles visuels", courant: "vision trouble, double ou perte de vision" },
  { id: "langage", medical: "Troubles du langage", courant: "difficulté à parler ou à comprendre" },
  { id: "deficit", medical: "Déficit moteur ou sensitif", courant: "faiblesse ou engourdissement d'un côté du corps, visage qui tombe" },
  { id: "confusion", medical: "Confusion ou malaise", courant: "désorientation, perte de connaissance, convulsions" },
  { id: "vertiges", medical: "Vertiges", courant: "étourdissements, sensation de tête qui tourne" },
  { id: "epistaxis", medical: "Épistaxis", courant: "saignement de nez abondant" },
  { id: "palpitations", medical: "Palpitations", courant: "cœur qui bat très fort ou irrégulièrement" },
  { id: "oedemes", medical: "Œdèmes des jambes", courant: "jambes ou chevilles gonflées" },
];
export const libelleSymptome = (s) => `${s.medical} (${s.courant})`;
