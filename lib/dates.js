export const TZ = process.env.APP_TZ || "Africa/Porto-Novo";

const fmtLong = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TZ,
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});
const fmtCourt = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, day: "2-digit", month: "2-digit" });

export const dateHeure = (d) => fmtLong.format(new Date(d)).replace(",", "");
export const dateCourte = (d) => fmtCourt.format(new Date(d));

// "YYYY-MM-DD" -> "JJ/MM/AAAA"
export function dateIso(s) {
  if (!s) return "";
  const [a, m, j] = String(s).slice(0, 10).split("-");
  return `${j}/${m}/${a}`;
}

const fmtJour = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
export const jourLocal = (d) => fmtJour.format(new Date(d));

const fmtLongue = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
export const dateLongue = (d = new Date()) => {
  const s = fmtLongue.format(new Date(d));
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const fmtHeure = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

// "Aujourd'hui, 07:33", "Hier, 19:32" ou "17/12, 20:10"
export function dateRelative(d) {
  const j = jourLocal(d);
  const auj = jourLocal(new Date());
  const hier = jourLocal(new Date(Date.now() - 86400000));
  const h = fmtHeure.format(new Date(d));
  if (j === auj) return `Aujourd'hui, ${h}`;
  if (j === hier) return `Hier, ${h}`;
  return `${dateCourte(d)}, ${h}`;
}

// Nombre de jours de suite avec au moins une mesure (aujourd'hui ou hier compris).
export function serieJours(dates) {
  const jours = new Set(dates.map(jourLocal));
  let t = Date.now();
  if (!jours.has(jourLocal(t))) t -= 86400000;
  let n = 0;
  while (jours.has(jourLocal(t))) {
    n++;
    t -= 86400000;
  }
  return n;
}

export const initiales = (prenom, nom) => `${(prenom || "?")[0]}${(nom || "")[0] || ""}`.toUpperCase();
