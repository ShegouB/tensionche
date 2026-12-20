// Illustrations originales du site (SVG), animées en CSS.

export function IlluMesure() {
  return (
    <svg viewBox="0 0 380 270" className="illu" role="img" aria-label="Un patient assis mesure sa tension au bras avec un tensiomètre">
      <ellipse cx="190" cy="236" rx="160" ry="16" fill="#0a2540" opacity=".07" />
      <rect x="20" y="196" width="340" height="16" rx="8" fill="#c9d9ea" />
      <rect x="50" y="212" width="12" height="28" rx="4" fill="#b3c6da" /><rect x="318" y="212" width="12" height="28" rx="4" fill="#b3c6da" />
      {/* avant-bras posé sur la table */}
      <rect x="40" y="150" width="250" height="52" rx="26" fill="#8a5636" />
      <rect x="40" y="150" width="250" height="20" rx="10" fill="#9c6342" opacity=".7" />
      <circle cx="292" cy="176" r="30" fill="#8a5636" />
      {/* brassard */}
      <rect x="92" y="138" width="86" height="76" rx="14" fill="#0a5cb8" />
      <rect x="92" y="138" width="86" height="22" rx="11" fill="#2f86e6" />
      <path d="M104 172h62M104 186h62" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
      <g className="il-souffle"><rect x="92" y="138" width="86" height="76" rx="14" fill="none" stroke="#7cc4ff" strokeWidth="3" /></g>
      {/* tuyau */}
      <path d="M178 176c20 0 20-34 46-34h22" fill="none" stroke="#33506f" strokeWidth="5" strokeLinecap="round" />
      {/* appareil */}
      <rect x="246" y="94" width="108" height="100" rx="18" fill="#fff" stroke="#c4d6ea" strokeWidth="2" />
      <rect x="258" y="106" width="84" height="48" rx="10" fill="#0a2540" />
      <text x="300" y="138" textAnchor="middle" fontSize="23" fontWeight="800" fill="#7cf0c0" fontFamily="Plus Jakarta Sans, sans-serif">128/82</text>
      <circle cx="276" cy="174" r="9" fill="#0a5cb8" /><circle cx="312" cy="174" r="9" fill="#e3f0fc" stroke="#c4d6ea" />
      <path className="il-coeur" d="M326 88s-14-9-14-18a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 9-14 18-14 18z" fill="#ef4444" />
      {/* soleil de confort / repère 5 min */}
      <g transform="translate(46 70)"><circle r="26" fill="#e3f0fc" /><path d="M0-14v14l9 6" stroke="#0a5cb8" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
      <text x="46" y="118" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0a5cb8" fontFamily="Plus Jakarta Sans, sans-serif">5 min de repos</text>
    </svg>
  );
}

export function IlluComprendre() {
  return (
    <svg viewBox="0 0 380 270" className="illu" role="img" aria-label="Un téléphone affiche un compteur vert, orange, rouge et un message clair">
      <ellipse cx="190" cy="248" rx="120" ry="12" fill="#0a2540" opacity=".07" />
      <rect x="112" y="14" width="156" height="232" rx="26" fill="#0a2540" />
      <rect x="120" y="24" width="140" height="212" rx="18" fill="#f3f8fc" />
      <path d="M142 128a48 48 0 0 1 96 0" fill="none" stroke="#16a34a" strokeWidth="13" strokeLinecap="round" strokeDasharray="40 400" pathLength="100" />
      <path d="M142 128a48 48 0 0 1 96 0" fill="none" stroke="#e5eef7" strokeWidth="13" strokeLinecap="round" opacity=".0" />
      <path d="M142 128a48 48 0 0 1 33-45.600" fill="none" stroke="#16a34a" strokeWidth="13" strokeLinecap="round" />
      <path d="M180 82.400a48 48 0 0 1 36 10.500" fill="none" stroke="#f59e0b" strokeWidth="13" strokeLinecap="round" />
      <path d="M221 97a48 48 0 0 1 17 31" fill="none" stroke="#dc2626" strokeWidth="13" strokeLinecap="round" />
      <g className="il-aiguille"><path d="M190 128L170 100" stroke="#0a2540" strokeWidth="4" strokeLinecap="round" /><circle cx="190" cy="128" r="7" fill="#0a2540" /></g>
      <text x="190" y="164" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0a2540" fontFamily="Plus Jakarta Sans, sans-serif">128/82</text>
      <rect x="136" y="176" width="108" height="46" rx="12" fill="#dcfce7" />
      <path d="M150 199l6 6 11-12" fill="none" stroke="#166534" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="176" y="190" width="56" height="6" rx="3" fill="#166534" opacity=".55" /><rect x="176" y="202" width="38" height="6" rx="3" fill="#166534" opacity=".35" />
      {/* feux */}
      <g transform="translate(300 60)"><rect x="-17" y="-8" width="34" height="96" rx="17" fill="#fff" stroke="#c4d6ea" strokeWidth="2" />
        <circle cy="14" r="9" fill="#dc2626" opacity=".28" /><circle cy="40" r="9" fill="#f59e0b" opacity=".28" /><circle className="il-feu" cy="66" r="9" fill="#16a34a" /></g>
      <g transform="translate(68 150)"><circle r="30" fill="#e3f0fc" /><path d="M-12 4l-4-8M0 8V-8M12 4l4-8" stroke="#0a5cb8" strokeWidth="3.500" strokeLinecap="round" fill="none" /><path d="M-14 10h28" stroke="#0a5cb8" strokeWidth="3.500" strokeLinecap="round" /></g>
    </svg>
  );
}

export function IlluMedecin() {
  return (
    <svg viewBox="0 0 380 270" className="illu" role="img" aria-label="Un tableau de bord médecin classe les patients par priorité et signale une alerte">
      <ellipse cx="190" cy="248" rx="150" ry="12" fill="#0a2540" opacity=".07" />
      <rect x="40" y="30" width="300" height="186" rx="16" fill="#0a2540" />
      <rect x="48" y="38" width="284" height="170" rx="10" fill="#f3f8fc" />
      <rect x="150" y="216" width="80" height="12" rx="6" fill="#b3c6da" /><rect x="120" y="226" width="140" height="10" rx="5" fill="#c9d9ea" />
      <rect x="60" y="50" width="86" height="12" rx="6" fill="#0a2540" opacity=".85" />
      <g className="il-ligne" style={{ "--i": 0 }}><rect x="60" y="74" width="260" height="34" rx="10" fill="#fee2e2" /><circle cx="78" cy="91" r="9" fill="#dc2626" /><rect x="96" y="82" width="90" height="8" rx="4" fill="#991b1b" opacity=".8" /><rect x="96" y="95" width="130" height="6" rx="3" fill="#991b1b" opacity=".35" /><rect x="268" y="84" width="40" height="14" rx="7" fill="#dc2626" /></g>
      <g className="il-ligne" style={{ "--i": 1 }}><rect x="60" y="116" width="260" height="34" rx="10" fill="#fef3c7" /><circle cx="78" cy="133" r="9" fill="#f59e0b" /><rect x="96" y="124" width="76" height="8" rx="4" fill="#92400e" opacity=".8" /><rect x="96" y="137" width="110" height="6" rx="3" fill="#92400e" opacity=".35" /></g>
      <g className="il-ligne" style={{ "--i": 2 }}><rect x="60" y="158" width="260" height="34" rx="10" fill="#dcfce7" /><circle cx="78" cy="175" r="9" fill="#16a34a" /><rect x="96" y="166" width="84" height="8" rx="4" fill="#166534" opacity=".8" /><rect x="96" y="179" width="120" height="6" rx="3" fill="#166534" opacity=".35" /></g>
      <g className="il-cloche" transform="translate(330 38)"><circle r="26" fill="#fff" stroke="#c4d6ea" strokeWidth="2" /><path d="M-9 6h18l-2-3V-3a7 7 0 0 0-14 0v6zM-3 10a3 3 0 0 0 6 0" fill="#0a5cb8" /><circle cx="12" cy="-12" r="9" fill="#dc2626" /><text x="12" y="-8.500" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" fontFamily="Plus Jakarta Sans, sans-serif">1</text></g>
    </svg>
  );
}

// Tracé d'ECG qui défile en arrière-plan.
const ECG = "M0 90H210l22-34 26 84 30-110 28 80 18-20H520l22-40 28 96 26-130 30 108 22-24H820l20-30 26 76 24-96 28 90 18-16H1200";
export function EcgFond({ className = "" }) {
  return (
    <svg className={`ecg-fond ${className}`} viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
      <path className="ecg-base" d={ECG} />
      <path className="ecg-trait" pathLength="1" d={ECG} />
    </svg>
  );
}
