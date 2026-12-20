"use client";

import { useEffect } from "react";

// Petit retour tactile sur les téléphones qui le permettent.
export default function Vibre({ motif = [40] }) {
  useEffect(() => {
    try { navigator.vibrate?.(motif); } catch {}
  }, []);
  return null;
}
