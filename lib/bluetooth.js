// Préparation de l'intégration Bluetooth des tensiomètres connectés (pas encore branchée dans l'interface).
// Les tensiomètres compatibles exposent le service GATT standard « Blood Pressure » (0x1810) et la
// caractéristique « Blood Pressure Measurement » (0x2A35), au format IEEE-11073 SFLOAT.
// Voir docs/BLUETOOTH.md pour le fonctionnement, les limites (iPhone, appareils à application propriétaire) et les étapes restantes.

export const SERVICE_TENSION = 0x1810;
export const CARACTERISTIQUE_MESURE = 0x2a35;

const exposant0 = (brut) => (brut >> 12) === 0;
// Décode un SFLOAT 16 bits (mantisse 12 bits signée, exposant 4 bits signé). Retourne null si valeur réservée.
export function lireSfloat(octets, pos) {
  const brut = octets[pos] | (octets[pos + 1] << 8);
  let mantisse = brut & 0x0fff;
  let exposant = brut >> 12;
  if (mantisse >= 0x0800) mantisse -= 0x1000;
  if (exposant >= 0x08) exposant -= 0x10;
  // Valeurs réservées : NaN, NRes, +INFINITY, -INFINITY, réservé
  if ([0x07ff, 0x0800, 0x0801, 0x0802, 0x0803].includes(brut & 0x0fff) && exposant0(brut)) return null;
  return mantisse * Math.pow(10, exposant);
}

// Décode une notification 0x2A35. `octets` : Uint8Array. Retourne { systole, diastole, pouls } en mmHg, ou null.
export function decoderMesure(octets) {
  if (!octets || octets.length < 7) return null;
  const drapeaux = octets[0];
  const kpa = (drapeaux & 0x01) !== 0;
  const aPouls = (drapeaux & 0x04) !== 0;
  const aHorodatage = (drapeaux & 0x02) !== 0;
  let sys = lireSfloat(octets, 1), dia = lireSfloat(octets, 3);
  if (sys === null || dia === null) return null;
  if (kpa) { sys *= 7.50062; dia *= 7.50062; }
  let pos = 7; // après la pression moyenne
  if (aHorodatage) pos += 7;
  let pouls = null;
  if (aPouls && octets.length >= pos + 2) {
    const v = lireSfloat(octets, pos);
    pouls = v === null ? null : Math.round(v);
  }
  return { systole: Math.round(sys), diastole: Math.round(dia), pouls };
}

// Lecture depuis le navigateur (Chrome sur Android et ordinateur ; non disponible sur iPhone). À brancher plus tard.
export async function lireDepuisAppareil() {
  if (typeof navigator === "undefined" || !navigator.bluetooth) throw new Error("Bluetooth non disponible dans ce navigateur.");
  const appareil = await navigator.bluetooth.requestDevice({ filters: [{ services: [SERVICE_TENSION] }] });
  const serveur = await appareil.gatt.connect();
  const service = await serveur.getPrimaryService(SERVICE_TENSION);
  const car = await service.getCharacteristic(CARACTERISTIQUE_MESURE);
  await car.startNotifications();
  return new Promise((resolve, reject) => {
    const delai = setTimeout(() => reject(new Error("Aucune mesure reçue.")), 120000);
    car.addEventListener("characteristicvaluechanged", (e) => {
      const v = decoderMesure(new Uint8Array(e.target.value.buffer));
      if (v) { clearTimeout(delai); resolve({ ...v, appareil: appareil.name || "" }); }
    });
  });
}
