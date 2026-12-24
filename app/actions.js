"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { query, tx } from "@/lib/db.js";
import { createSession, destroySession, requireRole, getSession, accueilDe } from "@/lib/auth.js";
import { tracer } from "@/lib/journal.js";
import { adresseIp, connexionBloquee, noterTentative, MESSAGE_BLOCAGE } from "@/lib/limite.js";
import { validerMesure, niveauMesure } from "@/lib/rules.js";
import { notifier } from "@/lib/notifier.js";
import { SYMPTOMES } from "@/lib/symptomes.js";
import { enregistrerMesure } from "@/lib/mesure-service.js";
import { testerPush } from "@/lib/notifier.js";

const txt = (fd, k) => String(fd.get(k) ?? "").trim();
const entier = (fd, k) => {
  const v = txt(fd, k);
  return /^-?\d+$/.test(v) ? Number(v) : null;
};
const retour = (chemin, cle, message) => redirect(`${chemin}?${cle}=${encodeURIComponent(message)}`);

const RE_IDENTIFIANT = /^[a-z0-9._-]{3,30}$/;
const MDP_FACTICE = "$2a$10$CwTycUXWue0Thq9StjUM0uJ8.nKcUV6tUAqNPSa1uVUWUBk8qkfOy";

function verifierCompte(fd) {
  const prenom = txt(fd, "prenom");
  const nom = txt(fd, "nom");
  const identifiant = txt(fd, "identifiant").toLowerCase();
  const mdp = String(fd.get("mdp") ?? "");
  const mdp2 = String(fd.get("mdp2") ?? "");
  if (!prenom || !nom) return { erreur: "Renseignez votre prénom et votre nom." };
  if (prenom.length > 60 || nom.length > 60) return { erreur: "Prénom ou nom trop long." };
  if (!RE_IDENTIFIANT.test(identifiant)) {
    return { erreur: "L'identifiant doit faire 3 à 30 caractères : lettres minuscules, chiffres, point, tiret ou souligné." };
  }
  if (mdp.length < 8) return { erreur: "Le mot de passe doit contenir au moins 8 caractères." };
  if (mdp !== mdp2) return { erreur: "Les deux mots de passe ne sont pas identiques." };
  return { prenom, nom, identifiant, mdp };
}

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Adresse e-mail facultative : retourne null si vide, undefined si invalide.
function lireEmail(fd) {
  const e = txt(fd, "email").toLowerCase();
  if (!e) return null;
  return e.length <= 120 && RE_EMAIL.test(e) ? e : undefined;
}

export async function inscrirePatient(fd) {
  const c = verifierCompte(fd);
  if (c.erreur) retour("/register", "erreur", c.erreur);

  const email = lireEmail(fd);
  if (email === undefined) retour("/register", "erreur", "Adresse e-mail invalide.");
  const medecinId = entier(fd, "medecin_id");
  if (fd.get("consentement") !== "on") {
    retour("/register", "erreur", "Le consentement à l'usage de vos données est nécessaire pour créer un compte.");
  }
  const naissance = txt(fd, "date_naissance");
  if (naissance && !/^\d{4}-\d{2}-\d{2}$/.test(naissance)) {
    retour("/register", "erreur", "Date de naissance invalide.");
  }
  const antecedents = txt(fd, "antecedents").slice(0, 2000);
  const traitements = txt(fd, "traitements").slice(0, 2000);

  const med = medecinId
    ? await query("SELECT id FROM utilisateur WHERE id = $1 AND role = 'medecin'", [medecinId])
    : { rows: [] };
  if (!med.rows.length) retour("/register", "erreur", "Choisissez votre médecin traitant dans la liste.");

  let userId;
  try {
    userId = await tx(async (db) => {
      const hash = await bcrypt.hash(c.mdp, 10);
      const u = await db.query(
        "INSERT INTO utilisateur (role, identifiant, mdp_hash, prenom, nom, email) VALUES ('patient', $1, $2, $3, $4, $5) RETURNING id",
        [c.identifiant, hash, c.prenom, c.nom, email]
      );
      await db.query(
        `INSERT INTO patient (utilisateur_id, medecin_id, date_naissance, antecedents, traitements, consentement_le)
         VALUES ($1, $2, $3, $4, $5, now())`,
        [u.rows[0].id, medecinId, naissance || null, antecedents, traitements]
      );
      return u.rows[0].id;
    });
  } catch (e) {
    if (e.code === "23505") retour("/register", "erreur", "Cet identifiant est déjà utilisé. Choisissez-en un autre.");
    throw e;
  }
  await createSession(userId);
  redirect("/patient");
}

export async function inscrireMedecin(fd) {
  const c = verifierCompte(fd);
  if (c.erreur) retour("/register/medecin", "erreur", c.erreur);

  const attendu = process.env.DOCTOR_INVITE_CODE;
  if (!attendu) {
    retour("/register/medecin", "erreur", "L'inscription des médecins n'est pas activée sur ce serveur.");
  }
  if (txt(fd, "code") !== attendu) retour("/register/medecin", "erreur", "Code d'invitation incorrect.");

  let userId;
  try {
    const hash = await bcrypt.hash(c.mdp, 10);
    const r = await query(
      "INSERT INTO utilisateur (role, identifiant, mdp_hash, prenom, nom) VALUES ('medecin', $1, $2, $3, $4) RETURNING id",
      [c.identifiant, hash, c.prenom, c.nom]
    );
    userId = r.rows[0].id;
  } catch (e) {
    if (e.code === "23505") retour("/register/medecin", "erreur", "Cet identifiant est déjà utilisé. Choisissez-en un autre.");
    throw e;
  }
  await createSession(userId);
  redirect("/medecin");
}

export async function connexion(fd) {
  const identifiant = txt(fd, "identifiant").toLowerCase();
  const mdp = String(fd.get("mdp") ?? "");
  const ip = adresseIp();
  if (await connexionBloquee(identifiant, ip)) retour("/login", "erreur", MESSAGE_BLOCAGE);
  const r = await query("SELECT id, role, mdp_hash, actif FROM utilisateur WHERE identifiant = $1", [identifiant]);
  const u = r.rows[0];
  const ok = await bcrypt.compare(mdp, u ? u.mdp_hash : MDP_FACTICE);
  await noterTentative(identifiant, ip, Boolean(u && ok));
  if (!u || !ok) retour("/login", "erreur", "Identifiant ou mot de passe incorrect.");
  if (!u.actif) retour("/login", "erreur", "Ce compte est désactivé. Contactez l'équipe du projet.");
  await createSession(u.id);
  redirect(accueilDe(u.role));
}

export async function deconnexion() {
  destroySession();
  redirect("/login");
}

export async function saisirMesure(fd) {
  const user = await requireRole("patient");
  const systole = entier(fd, "systole");
  const diastole = entier(fd, "diastole");
  const poulsBrut = txt(fd, "pouls");
  const pouls = poulsBrut === "" ? null : entier(fd, "pouls");

  const erreur = validerMesure({ systole, diastole, pouls: poulsBrut !== "" && pouls === null ? NaN : pouls });
  if (erreur) retour("/patient/saisie", "erreur", erreur);

  const symptomesOui = fd.get("symptomes_oui") === "on";
  const details = txt(fd, "symptomes").slice(0, 500);
  const coches = fd.getAll("sympt").map((id) => SYMPTOMES.find((s) => s.id === id)?.medical).filter(Boolean);
  const symptomes = symptomesOui ? [...coches, details].filter(Boolean).join(" · ") || "Symptômes signalés" : "";
  const traitementPris = fd.get("traitement_pris") === "on";

  const niveau = await enregistrerMesure({ utilisateur: user, systole, diastole, pouls, symptomes, traitementPris, source: "manuelle" });
  if (!niveau) retour("/patient", "erreur", "Profil patient introuvable.");
  redirect(`/patient?r=${niveau}`);
}

export async function envoyerConseil(fd) {
  const user = await requireRole("medecin");
  const patientId = entier(fd, "patient_id");
  const texte = txt(fd, "texte");
  const base = `/medecin/${patientId}`;
  if (!texte) retour(base, "erreur", "Écrivez votre conseil avant de l'envoyer.");
  if (texte.length > 1000) retour(base, "erreur", "Le conseil est trop long (1000 caractères maximum).");
  const ok = await query("SELECT 1 FROM patient WHERE utilisateur_id = $1 AND medecin_id = $2", [patientId, user.id]);
  if (!ok.rows.length) redirect("/medecin");
  await query("INSERT INTO conseil (medecin_id, patient_id, texte) VALUES ($1, $2, $3)", [user.id, patientId, texte]);
  await tracer(user.id, "conseil", patientId);
  await notifier(patientId, { type: "conseil", titre: `Nouveau conseil du Dr ${user.nom}`, texte: texte.length > 90 ? texte.slice(0, 90) + "…" : texte, lien: "/patient/conseils" });
  retour(base, "ok", "Conseil envoyé au patient.");
}

export async function modifierSeuils(fd) {
  const user = await requireRole("medecin");
  const patientId = entier(fd, "patient_id");
  const base = `/medecin/${patientId}`;
  const so = entier(fd, "seuil_sys_orange");
  const doo = entier(fd, "seuil_dia_orange");
  const sr = entier(fd, "seuil_sys_rouge");
  const dr = entier(fd, "seuil_dia_rouge");
  const valide =
    [so, doo, sr, dr].every((v) => v !== null) &&
    so >= 100 && so < sr && sr <= 260 && doo >= 60 && doo < dr && dr <= 160;
  if (!valide) {
    retour(base, "erreur", "Seuils invalides : chaque seuil rouge doit dépasser le seuil orange correspondant.");
  }
  const r = await query(
    `UPDATE patient SET seuil_sys_orange = $1, seuil_dia_orange = $2, seuil_sys_rouge = $3, seuil_dia_rouge = $4
     WHERE utilisateur_id = $5 AND medecin_id = $6`,
    [so, doo, sr, dr, patientId, user.id]
  );
  if (!r.rowCount) redirect("/medecin");
  await tracer(user.id, "seuils", patientId);
  retour(base, "ok", "Seuils enregistrés. Ils s'appliquent aux prochaines mesures.");
}

// Numéro au format international : +229..., ou numéro béninois à 10 chiffres commençant par 01
function normaliserTelephone(brut) {
  const v = brut.replace(/[\s.-]/g, "");
  if (/^\+\d{8,15}$/.test(v)) return v;
  if (/^01\d{8}$/.test(v)) return "+229" + v;
  return null;
}

export async function enregistrerRappels(fd) {
  const user = await requireRole("patient");
  const canal = txt(fd, "canal");
  const heureMatin = txt(fd, "heure_matin");
  const heureSoir = txt(fd, "heure_soir");
  const base = "/patient/profil";
  if (!["aucun", "sms", "whatsapp"].includes(canal)) retour(base, "erreur", "Choisissez un mode de rappel.");
  const re = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!re.test(heureMatin) || !re.test(heureSoir)) retour(base, "erreur", "Heures de rappel invalides.");
  if (heureMatin >= heureSoir) retour(base, "erreur", "L'heure du matin doit précéder celle du soir.");
  let tel = null;
  if (canal !== "aucun") {
    tel = normaliserTelephone(txt(fd, "telephone"));
    if (!tel) retour(base, "erreur", "Numéro invalide. Écrivez-le avec l'indicatif (+229…) ou 10 chiffres commençant par 01.");
    if (fd.get("consentement_rappels") !== "on") retour(base, "erreur", "Cochez la case pour accepter de recevoir des rappels.");
  }
  const push = fd.get("rappel_push") === "on";
  const email = fd.get("rappel_email") === "on";
  await query(
    "UPDATE patient SET canal_rappel = $1, telephone = $2, heure_matin = $3, heure_soir = $4, rappel_push = $5, rappel_email = $6 WHERE utilisateur_id = $7",
    [canal, tel, heureMatin, heureSoir, push, email, user.id]
  );
  retour(base, "ok", "Rappels enregistrés.");
}

export async function enregistrerPush(endpoint, p256dh, auth) {
  const user = await getSession();
  if (!user) return { ok: false };
  if (typeof endpoint !== "string" || !endpoint.startsWith("https://") || endpoint.length > 1000) return { ok: false };
  if (typeof p256dh !== "string" || typeof auth !== "string" || p256dh.length > 200 || auth.length > 100) return { ok: false };
  await query(
    `INSERT INTO push_abonnement (utilisateur_id, endpoint, p256dh, auth) VALUES ($1, $2, $3, $4)
     ON CONFLICT (endpoint) DO UPDATE SET utilisateur_id = EXCLUDED.utilisateur_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth`,
    [user.id, endpoint, p256dh, auth]
  );
  return { ok: true };
}

export async function supprimerPush(endpoint) {
  const user = await getSession();
  if (!user) return { ok: false };
  await query("DELETE FROM push_abonnement WHERE endpoint = $1 AND utilisateur_id = $2", [String(endpoint), user.id]);
  return { ok: true };
}

// ---------- Coordinateur ----------
export async function inscrireCoordinateur(fd) {
  const c = verifierCompte(fd);
  if (c.erreur) retour("/register/coordinateur", "erreur", c.erreur);
  const attendu = process.env.COORDINATOR_INVITE_CODE || process.env.DOCTOR_INVITE_CODE;
  if (!attendu) retour("/register/coordinateur", "erreur", "L'inscription des coordinateurs n'est pas activée sur ce serveur.");
  if (txt(fd, "code") !== attendu) retour("/register/coordinateur", "erreur", "Code d'invitation incorrect.");
  let userId;
  try {
    const hash = await bcrypt.hash(c.mdp, 10);
    const r = await query(
      "INSERT INTO utilisateur (role, identifiant, mdp_hash, prenom, nom) VALUES ('coordinateur', $1, $2, $3, $4) RETURNING id",
      [c.identifiant, hash, c.prenom, c.nom]
    );
    userId = r.rows[0].id;
  } catch (e) {
    if (e.code === "23505") retour("/register/coordinateur", "erreur", "Cet identifiant est déjà utilisé. Choisissez-en un autre.");
    throw e;
  }
  await createSession(userId);
  redirect("/coordination");
}

export async function enregistrerRelance(fd) {
  const user = await requireRole("coordinateur");
  const patientId = entier(fd, "patient_id");
  const note = txt(fd, "note").slice(0, 300);
  const ok = await query("SELECT 1 FROM patient WHERE utilisateur_id = $1", [patientId]);
  if (!ok.rows.length) redirect("/coordination");
  await query("INSERT INTO relance_suivi (patient_id, coordinateur_id, note) VALUES ($1, $2, $3)", [patientId, user.id, note]);
  await tracer(user.id, "relance", patientId);
  retour("/coordination", "ok", "Relance enregistrée.");
}

// ---------- Profil médical ----------
export async function enregistrerMorphologie(fd) {
  const user = await requireRole("patient");
  const p = txt(fd, "poids").replace(",", ".");
  const t = txt(fd, "taille");
  const poids = p === "" ? null : Number(p);
  const taille = t === "" ? null : Number(t);
  if (poids !== null && !(poids >= 20 && poids <= 300)) retour("/patient/profil", "erreur", "Poids invalide : indiquez-le en kilogrammes, entre 20 et 300.");
  if (taille !== null && !(Number.isInteger(taille) && taille >= 100 && taille <= 230)) retour("/patient/profil", "erreur", "Taille invalide : indiquez-la en centimètres, entre 100 et 230.");
  await query("UPDATE patient SET poids_kg = $1, taille_cm = $2 WHERE utilisateur_id = $3", [poids, taille, user.id]);
  retour("/patient/profil", "ok", "Poids et taille enregistrés.");
}

export async function ajouterBilan(fd) {
  const user = await requireRole("medecin");
  const patientId = entier(fd, "patient_id");
  const base = `/medecin/${patientId}`;
  const ok = await query("SELECT 1 FROM patient WHERE utilisateur_id = $1 AND medecin_id = $2", [patientId, user.id]);
  if (!ok.rows.length) redirect("/medecin");
  const date = txt(fd, "date_bilan");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > new Date().toISOString().slice(0, 10)) retour(base, "erreur", "Date du bilan invalide.");
  const num = (k, min, max) => {
    const v = txt(fd, k).replace(",", ".");
    if (v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= min && n <= max ? n : NaN;
  };
  const vals = { creatinine: num("creatinine", 10, 2000), alat: num("alat", 1, 5000), ldl: num("ldl", 0.05, 10), glycemie: num("glycemie", 0.2, 10) };
  if (Object.values(vals).some(Number.isNaN)) retour(base, "erreur", "Une valeur du bilan est hors limites. Vérifiez les unités indiquées.");
  if (Object.values(vals).every((v) => v === null)) retour(base, "erreur", "Renseignez au moins une valeur de bilan.");
  await query(
    "INSERT INTO bilan (patient_id, medecin_id, date_bilan, creatinine, alat, ldl, glycemie, note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
    [patientId, user.id, date, vals.creatinine, vals.alat, vals.ldl, vals.glycemie, txt(fd, "note").slice(0, 300)]
  );
  await tracer(user.id, "bilan", patientId);
  retour(base, "ok", "Bilan enregistré.");
}

// ---------- Administrateur ----------
export async function basculerCompte(fd) {
  const user = await requireRole("admin");
  const id = entier(fd, "id");
  const actif = fd.get("actif") === "1";
  if (id === user.id) retour("/admin", "erreur", "Vous ne pouvez pas désactiver votre propre compte.");
  const r = await query("UPDATE utilisateur SET actif = $1 WHERE id = $2 AND role <> 'admin'", [actif, id]);
  if (!r.rowCount) retour("/admin", "erreur", "Compte introuvable.");
  await tracer(user.id, actif ? "compte_active" : "compte_desactive", id);
  retour("/admin", "ok", actif ? "Compte réactivé." : "Compte désactivé : la personne ne peut plus se connecter.");
}

export async function changerMedecin(fd) {
  const user = await requireRole("admin");
  const patientId = entier(fd, "patient_id");
  const medecinId = entier(fd, "medecin_id");
  const m = await query("SELECT 1 FROM utilisateur WHERE id = $1 AND role = 'medecin' AND actif", [medecinId]);
  if (!m.rows.length) retour("/admin", "erreur", "Médecin introuvable.");
  const r = await query("UPDATE patient SET medecin_id = $1 WHERE utilisateur_id = $2", [medecinId, patientId]);
  if (!r.rowCount) retour("/admin", "erreur", "Patient introuvable.");
  await tracer(user.id, "medecin_change", patientId);
  await notifier(medecinId, { type: "patient", titre: "Nouveau patient", texte: "Un patient vous a été attribué.", lien: `/medecin/${patientId}` });
  retour("/admin", "ok", "Médecin référent modifié.");
}

// ---------- Modification du profil ----------
const PROFIL = { patient: "/patient/profil", medecin: "/medecin/profil", coordinateur: "/coordination/profil", admin: "/admin/profil" };

export async function modifierIdentite(fd) {
  const user = await getSession();
  if (!user) redirect("/login");
  const base = PROFIL[user.role];
  const prenom = txt(fd, "prenom");
  const nom = txt(fd, "nom");
  if (!prenom || !nom) retour(base, "erreur", "Renseignez votre prénom et votre nom.");
  if (prenom.length > 60 || nom.length > 60) retour(base, "erreur", "Prénom ou nom trop long.");
  const email = lireEmail(fd);
  if (email === undefined) retour(base, "erreur", "Adresse e-mail invalide.");
  await query("UPDATE utilisateur SET prenom = $1, nom = $2, email = $3 WHERE id = $4", [prenom, nom, email, user.id]);
  retour(base, "ok", "Vos informations ont été mises à jour.");
}

export async function modifierDossier(fd) {
  const user = await requireRole("patient");
  const base = PROFIL.patient;
  const naissance = txt(fd, "date_naissance");
  if (naissance && (!/^\d{4}-\d{2}-\d{2}$/.test(naissance) || naissance > new Date().toISOString().slice(0, 10) || naissance < "1900-01-01")) {
    retour(base, "erreur", "Date de naissance invalide.");
  }
  await query(
    "UPDATE patient SET date_naissance = $1, antecedents = $2, traitements = $3 WHERE utilisateur_id = $4",
    [naissance || null, txt(fd, "antecedents").slice(0, 2000), txt(fd, "traitements").slice(0, 2000), user.id]
  );
  retour(base, "ok", "Votre dossier a été mis à jour.");
}

export async function changerMotDePasse(fd) {
  const user = await getSession();
  if (!user) redirect("/login");
  const base = PROFIL[user.role];
  const actuel = String(fd.get("mdp_actuel") ?? "");
  const nouveau = String(fd.get("mdp_nouveau") ?? "");
  const confirmation = String(fd.get("mdp_confirmation") ?? "");
  if (nouveau.length < 8) retour(base, "erreur", "Le nouveau mot de passe doit contenir au moins 8 caractères.");
  if (nouveau !== confirmation) retour(base, "erreur", "Les deux nouveaux mots de passe ne sont pas identiques.");
  const ip = adresseIp();
  const cle = `mdp:${user.id}`;
  if (await connexionBloquee(cle, ip)) retour(base, "erreur", MESSAGE_BLOCAGE);
  const r = await query("SELECT mdp_hash FROM utilisateur WHERE id = $1", [user.id]);
  const ok = await bcrypt.compare(actuel, r.rows[0].mdp_hash);
  await noterTentative(cle, ip, ok);
  if (!ok) retour(base, "erreur", "Le mot de passe actuel est incorrect.");
  await query("UPDATE utilisateur SET mdp_hash = $1 WHERE id = $2", [await bcrypt.hash(nouveau, 10), user.id]);
  retour(base, "ok", "Mot de passe modifié.");
}


export async function changerTraitement(fd) {
  const user = await requireRole("medecin");
  const patientId = entier(fd, "patient_id");
  const base = `/medecin/${patientId}`;
  const ok = await query("SELECT 1 FROM patient WHERE utilisateur_id = $1 AND medecin_id = $2", [patientId, user.id]);
  if (!ok.rows.length) redirect("/medecin");
  const date = txt(fd, "debut");
  const description = txt(fd, "description").slice(0, 500);
  const aujourdhui = new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > aujourdhui || date < "2000-01-01") retour(base, "erreur", "Date de changement de traitement invalide.");
  if (!description) retour(base, "erreur", "Décrivez le traitement (molécules et doses) avant d'enregistrer.");
  await query("INSERT INTO traitement_changement (patient_id, medecin_id, debut, description) VALUES ($1, $2, $3, $4)", [patientId, user.id, date, description]);
  // Le traitement le plus récent devient le traitement habituel affiché dans le dossier.
  const dernier = await query("SELECT description FROM traitement_changement WHERE patient_id = $1 ORDER BY debut DESC, id DESC LIMIT 1", [patientId]);
  await query("UPDATE patient SET traitements = $1 WHERE utilisateur_id = $2", [dernier.rows[0].description, patientId]);
  await tracer(user.id, "traitement", patientId);
  retour(base, "ok", "Changement de traitement enregistré.");
}


// Suivi décidé par le médecin : tant qu'il n'est pas démarré, aucun rappel ni alerte n'existe pour le patient.
async function patientDuMedecin(user, patientId) {
  const r = await query("SELECT suivi_debut, suivi_fin FROM patient WHERE utilisateur_id = $1 AND medecin_id = $2", [patientId, user.id]);
  if (!r.rows.length) redirect("/medecin");
  return r.rows[0];
}

export async function demarrerSuivi(fd) {
  const user = await requireRole("medecin");
  const patientId = entier(fd, "patient_id");
  const retourVers = txt(fd, "retour") === "liste" ? "/medecin" : `/medecin/${patientId}`;
  const p = await patientDuMedecin(user, patientId);
  if (p.suivi_debut && !p.suivi_fin) retour(retourVers, "ok", "Le suivi est déjà en cours.");
  await query("UPDATE patient SET suivi_debut = now(), suivi_fin = NULL, suivi_motif = '' WHERE utilisateur_id = $1", [patientId]);
  await tracer(user.id, "suivi", patientId);
  await notifier(patientId, {
    type: "suivi",
    titre: "Votre suivi a commencé",
    texte: `Le Dr ${user.nom} suit désormais votre tension. Faites votre première mesure dès aujourd'hui : vous recevrez des rappels.`,
    lien: "/patient/saisie",
  });
  retour(retourVers, "ok", "Suivi démarré : les rappels et les alertes sont actifs pour ce patient.");
}

export async function arreterSuivi(fd) {
  const user = await requireRole("medecin");
  const patientId = entier(fd, "patient_id");
  const base = `/medecin/${patientId}`;
  const p = await patientDuMedecin(user, patientId);
  if (!p.suivi_debut || p.suivi_fin) retour(base, "ok", "Aucun suivi en cours.");
  const motif = txt(fd, "motif").slice(0, 200);
  await query("UPDATE patient SET suivi_fin = now(), suivi_motif = $1 WHERE utilisateur_id = $2", [motif, patientId]);
  await tracer(user.id, "suivi", patientId);
  await notifier(patientId, {
    type: "suivi",
    titre: "Votre suivi est terminé",
    texte: `Le Dr ${user.nom} a mis fin au suivi${motif ? ` (${motif})` : ""}. Les rappels sont arrêtés ; vos données restent consultables.`,
    lien: "/patient",
  });
  retour(base, "ok", "Suivi arrêté : plus de rappels ni d'alertes pour ce patient. Vous pouvez le reprendre à tout moment.");
}


export async function testerNotification() {
  const user = await getSession();
  if (!user) redirect("/login");
  const r = await testerPush(user.id);
  if (r.envoyes > 0) retour("/notifications", "ok", `Notification de test envoyée à ${r.envoyes} appareil${r.envoyes > 1 ? "s" : ""}. Elle doit apparaître dans quelques secondes, même application fermée.`);
  retour("/notifications", "erreur", `Aucune notification envoyée. ${r.erreurs.join(" ") || "Raison inconnue."}`);
}
