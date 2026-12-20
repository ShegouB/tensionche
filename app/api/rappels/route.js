import { NextResponse } from "next/server";
import { traiterRappels } from "@/lib/rappels.js";

export const dynamic = "force-dynamic";

// Déclenché par un planificateur externe toutes les 10 à 15 minutes :
//   curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://votre-domaine/api/rappels
async function traiter(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) {
    return NextResponse.json({ erreur: "CRON_SECRET non configuré (16 caractères minimum)." }, { status: 503 });
  }
  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ erreur: "Non autorisé." }, { status: 401 });
  }
  let maintenant = new Date();
  // Pour les tests uniquement : simuler l'heure
  if (process.env.RAPPELS_SIMULATION_HEURE === "1") {
    const v = new URL(req.url).searchParams.get("now");
    if (v && !Number.isNaN(Date.parse(v))) maintenant = new Date(v);
  }
  const bilan = await traiterRappels(maintenant);
  return NextResponse.json(bilan);
}

export const GET = traiter;
export const POST = traiter;
