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

// Envoie une notification push de test à l'utilisateur et retourne un diagnostic lisible.
export async function testerPush(utilisateurId) {
  if (!pushConfigure()) return { envoyes: 0, erreurs: ["Les clés VAPID ne sont pas définies sur le serveur (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)."] };
  const erreurs = [];
  const envoyes = await envoyerPush(utilisateurId, { titre: "Notification de test", texte: "Si vous voyez ceci, les notifications fonctionnent sur cet appareil.", lien: "/notifications", tag: "test" }, erreurs);
  return { envoyes, erreurs };
}

async function envoyerPush(utilisateurId, charge, erreurs = []) {
  const abos = (await query("SELECT * FROM push_abonnement WHERE utilisateur_id = $1", [utilisateurId])).rows;
  if (!abos.length) { erreurs.push("Aucun appareil abonné : activez les notifications sur cet appareil."); return 0; }
  const modWebPush = await import("web-push");
  const webpush = modWebPush.default ?? modWebPush; // selon le mode de compilation, l'export est « default » ou direct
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
          { TTL: 3600, urgency: "high" }
        );
        envoyes++;
      } catch (e) {
        const code = e?.statusCode;
        if (code === 404 || code === 410) {
          await query("DELETE FROM push_abonnement WHERE id = $1", [a.id]);
          erreurs.push("Cet appareil n'est plus abonné (abonnement expiré) : réactivez les notifications.");
        } else if (code === 401 || code === 403) {
          erreurs.push(`Le service de notification refuse les clés du serveur (code ${code}). L'appareil s'est abonné avec d'autres clés VAPID : désactivez puis réactivez les notifications.`);
        } else {
          erreurs.push(`Échec d'envoi (${code || "réseau"}) : ${String(e?.body || e?.message || "").slice(0, 120)}`);
        }
        console.error("push échoué :", code, String(e?.body || e?.message || "").slice(0, 200));
      }
    })
  );
  return envoyes;
}
