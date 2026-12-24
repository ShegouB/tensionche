// Conditions de mesure : pictogrammes originaux (SVG), inspirés des recommandations de mesure ESC 2024.
// Les images officielles de l'ESC sont protégées : à remplacer, si souhaité, par des visuels validés par le Dr Didagbe.
const C = { peau: "#8a5636", bleu: "#0a5cb8", nuit: "#0a2540", clair: "#e3f0fc", trait: "#c4d6ea", rouge: "#dc2626", vert: "#16a34a" };

function Cadre({ children, label }) {
  return <svg viewBox="0 0 120 92" role="img" aria-label={label} className="picto">{children}</svg>;
}

const FIGURES = {
  assis: (
    <Cadre label="Personne assise, dos droit et soutenu, pieds à plat sur le sol, jambes décroisées">
      <rect x="14" y="16" width="8" height="52" rx="4" fill={C.trait} />
      <rect x="14" y="60" width="46" height="8" rx="4" fill={C.trait} />
      <circle cx="40" cy="20" r="9" fill={C.peau} />
      <rect x="29" y="31" width="22" height="30" rx="10" fill={C.bleu} />
      <rect x="29" y="55" width="40" height="10" rx="5" fill={C.nuit} />
      <rect x="62" y="55" width="9" height="28" rx="4" fill={C.nuit} />
      <rect x="58" y="78" width="20" height="6" rx="3" fill={C.peau} />
      <path d="M86 40v30M80 64l6 8 6-8" stroke={C.vert} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Cadre>
  ),
  repos: (
    <Cadre label="Horloge indiquant 5 minutes de repos, sans parler">
      <circle cx="46" cy="46" r="28" fill={C.clair} stroke={C.bleu} strokeWidth="3" />
      <path d="M46 28v18l12 8" stroke={C.bleu} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x="46" y="88" textAnchor="middle" fontSize="11" fontWeight="800" fill={C.bleu}>5 min</text>
      <rect x="84" y="36" width="22" height="22" rx="11" fill="none" stroke={C.rouge} strokeWidth="3" />
      <path d="M88 40l14 14" stroke={C.rouge} strokeWidth="3" />
      <path d="M90 47h10" stroke={C.nuit} strokeWidth="3" strokeLinecap="round" opacity=".0" />
      <path d="M90 44c2-2 6-2 8 0M90 50c2 2 6 2 8 0" stroke={C.nuit} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </Cadre>
  ),
  bras: (
    <Cadre label="Bras nu posé sur une table, brassard à la hauteur du cœur">
      <rect x="6" y="64" width="108" height="9" rx="4.5" fill={C.trait} />
      <rect x="12" y="73" width="8" height="14" rx="3" fill={C.trait} /><rect x="100" y="73" width="8" height="14" rx="3" fill={C.trait} />
      <rect x="12" y="40" width="84" height="24" rx="12" fill={C.peau} />
      <rect x="34" y="34" width="34" height="36" rx="8" fill={C.bleu} />
      <rect x="34" y="34" width="34" height="10" rx="5" fill="#2f86e6" />
      <circle cx="104" cy="52" r="12" fill={C.peau} />
      <path d="M20 14c0 8-8 12-8 18 0 6 8 8 8-2" fill="none" stroke="none" />
      <circle cx="22" cy="20" r="9" fill={C.rouge} opacity=".9" /><text x="22" y="24" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">♥</text>
      <path d="M31 20h54" stroke={C.vert} strokeWidth="2.5" strokeDasharray="4 4" /><path d="M85 20l-6-4m6 4l-6 4" stroke={C.vert} strokeWidth="2.5" strokeLinecap="round" />
    </Cadre>
  ),
  brassard: (
    <Cadre label="Brassard de bonne taille, placé à deux centimètres au-dessus du pli du coude">
      <rect x="10" y="40" width="96" height="24" rx="12" fill={C.peau} />
      <rect x="40" y="34" width="32" height="36" rx="8" fill={C.bleu} />
      <path d="M86 36v34" stroke={C.nuit} strokeWidth="2" strokeDasharray="3 3" />
      <path d="M72 24h14" stroke={C.vert} strokeWidth="3" strokeLinecap="round" /><path d="M72 20v8M86 20v8" stroke={C.vert} strokeWidth="3" strokeLinecap="round" />
      <text x="79" y="16" textAnchor="middle" fontSize="11" fontWeight="800" fill={C.vert}>2 cm</text>
      <text x="56" y="84" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={C.nuit}>taille adaptée au bras</text>
    </Cadre>
  ),
  eviter: (
    <Cadre label="À éviter dans les 30 minutes avant la mesure : café, tabac, effort physique">
      <path d="M18 34h28v22a14 14 0 0 1-28 0z" fill={C.clair} stroke={C.nuit} strokeWidth="3" />
      <path d="M46 40h6a6 6 0 0 1 0 12h-6" fill="none" stroke={C.nuit} strokeWidth="3" />
      <rect x="64" y="52" width="40" height="7" rx="3.5" fill={C.nuit} /><rect x="96" y="52" width="8" height="7" rx="2" fill="#d97706" />
      <path d="M72 46c0-6 6-6 6-12" stroke={C.trait} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M10 78l100-70" stroke={C.rouge} strokeWidth="4" strokeLinecap="round" />
      <text x="60" y="88" textAnchor="middle" fontSize="10" fontWeight="800" fill={C.rouge}>30 min avant</text>
    </Cadre>
  ),
  frequence: (
    <Cadre label="Deux mesures le matin et deux le soir, pendant trois jours">
      <rect x="8" y="14" width="48" height="56" rx="10" fill={C.clair} stroke={C.bleu} strokeWidth="2.5" />
      <circle cx="32" cy="30" r="8" fill="#f59e0b" /><text x="32" y="58" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.bleu}>2×</text>
      <rect x="64" y="14" width="48" height="56" rx="10" fill={C.nuit} />
      <path d="M92 24a9 9 0 1 0 8 13 7 7 0 0 1-8-13z" fill="#fde68a" /><text x="88" y="58" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">2×</text>
      <text x="60" y="86" textAnchor="middle" fontSize="10" fontWeight="800" fill={C.nuit}>matin et soir · 3 jours</text>
    </Cadre>
  ),
};

const POINTS = [
  { f: "assis", t: "Assis, dos soutenu", d: "Pieds à plat, jambes non croisées, vessie vide." },
  { f: "repos", t: "5 minutes de repos", d: "Sans parler, sans téléphone, avant de mesurer." },
  { f: "bras", t: "Bras nu et soutenu", d: "Posé sur une table, brassard à hauteur du cœur." },
  { f: "brassard", t: "Bon brassard", d: "Taille adaptée au bras, 2 cm au-dessus du pli du coude." },
  { f: "eviter", t: "Rien avant", d: "Ni café, ni tabac, ni effort dans les 30 minutes qui précèdent." },
  { f: "frequence", t: "Plusieurs mesures", d: "Deux le matin et deux le soir, pendant 3 jours (idéalement 7)." },
];

export function ConditionsMesure() {
  return (
    <ul className="conditions">
      {POINTS.map((p) => (
        <li key={p.f}>
          <div className="picto-cadre">{FIGURES[p.f]}</div>
          <b>{p.t}</b>
          <span>{p.d}</span>
        </li>
      ))}
    </ul>
  );
}
