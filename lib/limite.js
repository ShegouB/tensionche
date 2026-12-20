import { headers } from "next/headers";
import { query } from "./db.js";

const FENETRE_MIN = 15;
const MAX_PAR_IDENTIFIANT = 5;
const MAX_PAR_IP = 30;

export function adresseIp() {
  const h = headers();
  return (h.get("x-forwarded-for") || h.get("x-real-ip") || "").split(",")[0].trim().slice(0, 64);
}

// Vrai si trop d'échecs récents pour cet identifiant ou cette adresse.
export async function connexionBloquee(identifiant, ip) {
  const r = await query(
    `SELECT
       count(*) FILTER (WHERE identifiant = $1)::int AS par_id,
       count(*) FILTER (WHERE ip = $2 AND $2 <> '')::int AS par_ip
     FROM connexion_tentative
     WHERE NOT reussie AND cree_le > now() - ($3 || ' minutes')::interval`,
    [identifiant, ip, String(FENETRE_MIN)]
  );
  return r.rows[0].par_id >= MAX_PAR_IDENTIFIANT || r.rows[0].par_ip >= MAX_PAR_IP;
}

export async function noterTentative(identifiant, ip, reussie) {
  await query("INSERT INTO connexion_tentative (identifiant, ip, reussie) VALUES ($1, $2, $3)", [identifiant.slice(0, 60), ip, reussie]);
  if (reussie) {
    // une connexion réussie remet le compteur de l'identifiant à zéro
    await query("DELETE FROM connexion_tentative WHERE identifiant = $1 AND NOT reussie", [identifiant.slice(0, 60)]);
  }
  // ménage : on ne garde que 7 jours
  await query("DELETE FROM connexion_tentative WHERE cree_le < now() - interval '7 days'");
}

export const MESSAGE_BLOCAGE = `Trop de tentatives échouées. Réessayez dans ${FENETRE_MIN} minutes.`;
