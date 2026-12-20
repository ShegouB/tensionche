// Période d'affichage (en jours) lue dans l'adresse, limitée à des valeurs connues.
export const PERIODES = [7, 30, 90];
export function lirePeriode(searchParams, defaut = 30) {
  const p = Number(searchParams?.p);
  return PERIODES.includes(p) ? p : defaut;
}
