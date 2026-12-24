import { query } from "./db.js";

// Notification dans l'application + notification push si le navigateur de l'utilisateur est abonné.
// Ne lève jamais d'erreur : une notification ratée ne doit pas empêcher d'enregistrer une mesure ou un conseil.
export function pushConfigure() {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

// Retourne { push: nombre de notifications push envoyées }. Avec push: false, seule la notification dans l'application est créée.
export async function notifier(utilisateurId, { type, titre, texte = "", lien = "", tag = "", push = true }) {
  const bilan = { push: 0 };
  try {
    await query(
      "INSERT INTO notification (utilisateur_id, type, titre, texte, lien) VALUES ($1, $2, $3, $4, $5)",
      [utilisateurId, type, titre, texte, lien]
    );
    if (push && pushConfigure()) bilan.push = await envoyerPush(utilisateurId, { titre, texte, lien, tag });
  } catch (e) {
    console.error("notification impossible :", e?.message);
  }
  return bilan;
}

async function envoyerPush(utilisateurId, charge) {
  const abos = (await query("SELECT * FROM push_abonnement WHERE utilisateur_id = $1", [utilisateurId])).rows;
  if (!abos.length) return 0;
  const webpush = (await import("web-push")).default;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:contact@example.org",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
  let envoyes = 0;
  await Promise.all(
    abos.map(async (a) => {
      try {
        await webpush.sendNotification(
          { endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } },
          JSON.stringify(charge),
          { TTL: 3600 }
        );
        envoyes++;
      } catch (e) {
        if (e?.statusCode === 404 || e?.statusCode === 410) {
          await query("DELETE FROM push_abonnement WHERE id = $1", [a.id]);
        }
      }
    })
  );
  return envoyes;
}
