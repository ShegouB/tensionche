export function imc(poids, taille) {
  const p = Number(poids), t = Number(taille);
  if (!p || !t) return null;
  return Math.round((p / ((t / 100) ** 2)) * 10) / 10;
}
export function categorieImc(v) {
  if (v == null) return "";
  if (v < 18.5) return "Insuffisance pondérale";
  if (v < 25) return "Poids normal";
  if (v < 30) return "Surpoids";
  return "Obésité";
}
