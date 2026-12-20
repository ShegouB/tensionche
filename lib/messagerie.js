// Envoi de messages WhatsApp / SMS via Twilio (API REST, sans dépendance).
// Sans configuration, les messages sont seulement journalisés (statut « simule »).
//
// Variables : TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
//   TWILIO_SMS_FROM        numéro ou identifiant expéditeur SMS
//   TWILIO_WHATSAPP_FROM   expéditeur WhatsApp, par exemple whatsapp:+14155238886
export function messagerieConfiguree() {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN);
}

export async function envoyerMessage({ canal, telephone, texte }) {
  if (!messagerieConfiguree()) return { statut: "simule", detail: "Messagerie non configurée : message non envoyé." };
  const from = canal === "whatsapp" ? process.env.TWILIO_WHATSAPP_FROM : process.env.TWILIO_SMS_FROM;
  if (!from) return { statut: "echec", detail: `Expéditeur ${canal} non configuré.` };
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const corps = new URLSearchParams({
    To: canal === "whatsapp" ? `whatsapp:${telephone}` : telephone,
    From: from,
    Body: texte,
  });
  try {
    const rep = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: corps,
    });
    if (!rep.ok) {
      const t = await rep.text();
      return { statut: "echec", detail: `HTTP ${rep.status} ${t.slice(0, 160)}` };
    }
    const j = await rep.json();
    return { statut: "envoye", detail: j.sid || "" };
  } catch (e) {
    return { statut: "echec", detail: String(e?.message || e).slice(0, 160) };
  }
}
