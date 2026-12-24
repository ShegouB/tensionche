import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { query } from "./db.js";

const COOKIE = "hta_session";
const DUREE = 7 * 24 * 3600;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET doit contenir au moins 32 caractères.");
    }
    return new TextEncoder().encode("secret-local-de-developpement-uniquement-0123456789");
  }
  return new TextEncoder().encode(s);
}

export async function createSession(userId) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DUREE}s`)
    .sign(secret());
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: (headers().get("x-forwarded-proto") || "").split(",")[0].trim() === "https",
    path: "/",
    maxAge: DUREE,
  });
}

export function destroySession() {
  cookies().delete(COOKIE);
}

export async function getSession() {
  const c = cookies().get(COOKIE);
  if (!c) return null;
  try {
    const { payload } = await jwtVerify(c.value, secret());
    const r = await query("SELECT id, role, prenom, nom, email FROM utilisateur WHERE id = $1 AND actif", [payload.uid]);
    return r.rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function requireRole(role) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== role) redirect(accueilDe(user.role));
  return user;
}

export function accueilDe(role) {
  return role === "medecin" ? "/medecin" : role === "coordinateur" ? "/coordination" : role === "admin" ? "/admin" : "/patient";
}
