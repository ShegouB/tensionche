// Crée un compte administrateur : node scripts/creer-admin.js <identifiant> <mot de passe> "<Prénom>" "<Nom>"
import "./env.js";
import bcrypt from "bcryptjs";
import { ensureSchema, pool } from "../lib/db.js";

const [identifiant, mdp, prenom = "Admin", nom = "Plateforme"] = process.argv.slice(2);
if (!identifiant || !mdp || mdp.length < 12) {
  console.error('Usage : npm run admin -- <identifiant> <mot de passe de 12 caractères minimum> ["Prénom"] ["Nom"]');
  process.exit(1);
}
await ensureSchema();
const hash = await bcrypt.hash(mdp, 10);
try {
  await pool().query("INSERT INTO utilisateur (role, identifiant, mdp_hash, prenom, nom) VALUES ('admin', $1, $2, $3, $4)", [identifiant.toLowerCase(), hash, prenom, nom]);
  console.log("Administrateur créé :", identifiant.toLowerCase());
} catch (e) {
  console.error(e.code === "23505" ? "Cet identifiant existe déjà." : e.message);
  process.exitCode = 1;
}
await pool().end();
