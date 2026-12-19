import "./env.js";
import { ensureSchema, pool } from "../lib/db.js";

await ensureSchema();
console.log("Tables créées (ou déjà présentes).");
await pool().end();
