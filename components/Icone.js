const CHEMINS = {
  home: ["M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z", "M7.6 12h2.3l1.4-2.6 2 4.4 1.4-1.8h1.7"],
  hist: ["M3 12.5h4l2.2-6.5 4 12 2.3-5.5H21", ""],
  msg: ["M5.5 4.5h13A2.5 2.5 0 0 1 21 7v7.5a2.5 2.5 0 0 1-2.5 2.5H12l-4 3.2V17H5.5A2.5 2.5 0 0 1 3 14.5V7a2.5 2.5 0 0 1 2.5-2.5z", "M12 8v5M9.5 10.5h5"],
  bell: ["M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4z", "M9.8 21a2.3 2.3 0 0 0 4.4 0"],
  user: ["M12 12.2a4.1 4.1 0 1 0 0-8.2 4.1 4.1 0 0 0 0 8.2z", "M4.5 20.5c.6-3.6 3.6-5.6 7.5-5.6s6.9 2 7.5 5.6"],
  ppl: ["M6.5 3.5v5.2a4 4 0 0 0 8 0V3.5", "M10.5 12.7v2.1a4.8 4.8 0 0 0 9.6 0v-1.3M20.1 11.9a1.7 1.7 0 1 0 0 .01"],
  ecg: ["M3 12h4l2-5 4 10 2-5h6", ""],
  steth: ["M6 3v6a4 4 0 0 0 8 0V3M10 13v2a4 4 0 0 0 8 0v-1", "M16 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0"],
  cardio: ["M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z", "M7.6 12h2.3l1.4-2.6 2 4.4 1.4-1.8h1.7"],
  warn: ["M12 4l9 15.6H3z", "M12 10v4.2M12 17.2v.01"],
  phone: ["M5.2 3.8h3.6l1.9 4.7-2.3 1.5a10.6 10.6 0 0 0 4.6 4.6l1.5-2.3 4.7 1.9v3.6a1.9 1.9 0 0 1-2 1.9A15.6 15.6 0 0 1 3.3 5.8a1.9 1.9 0 0 1 1.9-2z", ""],
  gauge: ["M4 16.5a8 8 0 1 1 16 0z", "M12 16.5l3.6-5M8 20.5h8"],
  shield: ["M12 3l7.8 2.9v5.7c0 4.5-3.2 7.9-7.8 9.4-4.6-1.5-7.8-4.9-7.8-9.4V5.9z", "M8.8 12l2.2 2.2 4.2-4.4"],
  heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z",
  grid: "M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z",
  pulse: "M3 12h4l3-9 4 18 3-9h4",
  plus: "M12 5v14M5 12h14",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2",
  back: "M15 18l-6-6 6-6",
  right: "M9 18l6-6-6-6",
  search: "M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  check: "M5 13l4 4L19 7",
  out: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  down: "M12 3v12M7 10l5 5 5-5M5 21h14",
  minus: "M5 12h14",
  arrow: "M5 12h14M13 6l6 6-6 6",
  close: "M6 6l12 12M18 6L6 18",
};

// Jeu d'icônes TensionTché : trait arrondi ; `plein` ajoute le remplissage turquoise doux de l'état actif.
export default function Icone({ n, size = 22, w = 1.9, className, plein = false }) {
  const c = CHEMINS[n];
  const [d, d2] = Array.isArray(c) ? c : [c, ""];
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={plein ? w + 0.2 : w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} fill={plein && d2 ? "#c8f2ea" : "none"} />
      {d2 && <path d={d2} />}
    </svg>
  );
}
