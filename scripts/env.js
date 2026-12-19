// Charge .env.local si présent (pour les scripts hors Next.js), sans écraser les variables déjà définies.
import fs from "node:fs";
import path from "node:path";

const fichier = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(fichier)) {
  for (const ligne of fs.readFileSync(fichier, "utf8").split(/\r?\n/)) {
    const m = ligne.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || ligne.trim().startsWith("#")) continue;
    const valeur = m[2].replace(/^["']|["']$/g, "");
    if (process.env[m[1]] === undefined) process.env[m[1]] = valeur;
  }
}
