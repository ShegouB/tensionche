"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { query, tx } from "@/lib/db.js";
import { createSession, destroySession, requireRole } from "@/lib/auth.js";
import { validerMesure, niveauMesure } from "@/lib/rules.js";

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

export async function inscrirePatient(fd) {
  const c = verifierCompte(fd);
  if (c.erreur) retour("/register", "erreur", c.erreur);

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
        "INSERT INTO utilisateur (role, identifiant, mdp_hash, prenom, nom) VALUES ('patient', $1, $2, $3, $4) RETURNING id",
        [c.identifiant, hash, c.prenom, c.nom]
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
  const r = await query("SELECT id, role, mdp_hash FROM utilisateur WHERE identifiant = $1", [identifiant]);
  const u = r.rows[0];
  const ok = await bcrypt.compare(mdp, u ? u.mdp_hash : MDP_FACTICE);
  if (!u || !ok) retour("/login", "erreur", "Identifiant ou mot de passe incorrect.");
  await createSession(u.id);
  redirect(u.role === "medecin" ? "/medecin" : "/patient");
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
  const symptomes = symptomesOui ? details || "Symptômes signalés" : "";
  const traitementPris = fd.get("traitement_pris") === "on";

  const p = await query("SELECT * FROM patient WHERE utilisateur_id = $1", [user.id]);
  if (!p.rows.length) retour("/patient", "erreur", "Profil patient introuvable.");
  const niveau = niveauMesure({ systole, diastole, symptomes }, p.rows[0]);

  await query(
    `INSERT INTO mesure (patient_id, systole, diastole, pouls, symptomes, traitement_pris, niveau)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [user.id, systole, diastole, pouls, symptomes, traitementPris, niveau]
  );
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
  retour(base, "ok", "Seuils enregistrés. Ils s'appliquent aux prochaines mesures.");
}
