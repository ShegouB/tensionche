// Envoi d'e-mails via Resend (API REST, sans dépendance). Sans configuration, l'envoi est seulement simulé.
// Variables : RESEND_API_KEY, MAIL_FROM (par exemple « TensionTché <rappels@votre-domaine.org> »,
// l'adresse doit appartenir à un domaine vérifié chez Resend).
export function courrielConfigure() {
  return Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
}

const echapper = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export async function envoyerCourriel({ a, sujet, texte, lien = "", libelleLien = "Saisir ma mesure" }) {
  if (!courrielConfigure()) return { statut: "simule", detail: "E-mail non configuré : message non envoyé." };
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#0a2540">
  <h2 style="color:#0a5cb8">${echapper(sujet)}</h2>
  <p style="font-size:16px;line-height:1.5">${echapper(texte)}</p>
  ${lien ? `<p><a href="${echapper(lien)}" style="display:inline-block;background:#0a5cb8;color:#fff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:12px">${echapper(libelleLien)}</a></p>` : ""}
  <p style="font-size:12px;color:#5b7085">Vous recevez ce message car votre médecin suit votre tension avec TensionTché. Vous pouvez désactiver les rappels par e-mail dans votre profil. Aucun chiffre de santé n'est envoyé par e-mail.</p>
</div>`;
  try {
    const rep = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM, to: [a], subject: sujet, text: `${texte}${lien ? `\n\n${lien}` : ""}`, html }),
    });
    if (!rep.ok) return { statut: "echec", detail: `HTTP ${rep.status} ${(await rep.text()).slice(0, 160)}` };
    const j = await rep.json();
    return { statut: "envoye", detail: j.id || "" };
  } catch (e) {
    return { statut: "echec", detail: String(e?.message || e).slice(0, 160) };
  }
}
