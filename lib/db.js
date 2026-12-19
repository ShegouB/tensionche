import pg from "pg";
import { SCHEMA } from "./schema.js";

const g = globalThis;

export function pool() {
  if (!g.__htaPool) {
    if (!process.env.DATABASE_URL) {
      throw new Error("La variable DATABASE_URL est manquante.");
    }
    g.__htaPool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 10000,
    });
  }
  return g.__htaPool;
}

// Crée les tables si elles n'existent pas. Un verrou évite les courses au démarrage à froid.
export async function ensureSchema() {
  if (!g.__htaSchema) {
    g.__htaSchema = (async () => {
      const client = await pool().connect();
      try {
        await client.query("SELECT pg_advisory_lock(727001)");
        await client.query(SCHEMA);
        await client.query("SELECT pg_advisory_unlock(727001)");
      } finally {
        client.release();
      }
    })().catch((e) => {
      g.__htaSchema = null;
      throw e;
    });
  }
  return g.__htaSchema;
}

export async function query(text, params) {
  await ensureSchema();
  return pool().query(text, params);
}

export async function tx(fn) {
  await ensureSchema();
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
