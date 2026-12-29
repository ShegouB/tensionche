"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icone from "./Icone.js";

const PATIENT = [
  { href: "/patient", label: "Accueil", icone: "home" },
  { href: "/patient/historique", label: "Historique", icone: "hist" },
  { href: "/patient/conseils", label: "Conseils", icone: "msg", badge: "conseils" },
  { href: "/patient/profil", label: "Profil", icone: "user" },
];
const MEDECIN = [
  { href: "/medecin", label: "Patients", icone: "ppl" },
  { href: "/medecin/alertes", label: "Alertes", icone: "cardio", badge: "alertes" },
  { href: "/medecin/conseils", label: "Conseils", icone: "msg" },
  { href: "/medecin/profil", label: "Profil", icone: "user" },
];
const COORD = [
  { href: "/coordination", label: "À relancer", icone: "phone", badge: "relances" },
  { href: "/notifications", label: "Notifications", icone: "bell", badge: "notifs" },
  { href: "/coordination/profil", label: "Profil", icone: "user" },
];
const ADMIN = [
  { href: "/admin", label: "Administration", icone: "shield" },
  { href: "/admin/profil", label: "Profil", icone: "user" },
];
const SOUS = ["alertes", "conseils", "profil", "historique", "saisie", "notifications"];

function actif(chemin, href) {
  if (chemin === href) return true;
  const racine = href.split("/").length === 2;
  if (racine) {
    // « Accueil » / « Patients » restent actifs sur le dossier d'un patient, mais pas sur les autres onglets
    return chemin.startsWith(href + "/") && !SOUS.includes(chemin.split("/")[2]);
  }
  return chemin.startsWith(href + "/");
}

export default function Nav({ role, badges = {}, variante }) {
  const chemin = usePathname() || "";
  const items = role === "medecin" ? MEDECIN : role === "coordinateur" ? COORD : role === "admin" ? ADMIN : PATIENT;
  return (
    <nav className={variante === "onglets" ? "onglets" : "menu-lateral"} aria-label="Navigation principale">
      {(variante === "lateral" && role !== "coordinateur" ? [...items.slice(0, -1), { href: "/notifications", label: "Notifications", icone: "bell", badge: "notifs" }, items[items.length - 1]] : items).map((it, idx) => {
        const on = actif(chemin, it.href);
        const n = it.badge ? badges[it.badge] : 0;
        const fab = variante === "onglets" && role === "patient" && idx === 2;
        return (
          <Fragment key={it.href}>
            {fab && (
              <Link href="/patient/saisie" className="nav-fab" aria-label="Saisir ma mesure">
                <span className="fab-rond"><Icone n="plus" size={28} w={2.8} /></span>
                <span className="nav-label">Mesurer</span>
              </Link>
            )}
          <Link href={it.href} className={`nav-item${on ? " on" : ""}`} aria-current={on ? "page" : undefined}>
            <span className="nav-icone">
              <Icone n={it.icone} size={variante === "onglets" ? 26 : 22} plein={on} />
              {n > 0 && <span className="pastille">{n > 9 ? "9+" : n}</span>}
            </span>
            <span className="nav-label">{it.label}</span>
          </Link>
          </Fragment>
        );
      })}
    </nav>
  );
}
