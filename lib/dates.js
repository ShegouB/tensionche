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
