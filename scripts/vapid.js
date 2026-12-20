// Génère une paire de clés VAPID pour les notifications push.
import { createRequire } from "module";
const webpush = createRequire(import.meta.url)("web-push");
const k = webpush.generateVAPIDKeys();
console.log(`VAPID_PUBLIC_KEY=${k.publicKey}\nVAPID_PRIVATE_KEY=${k.privateKey}`);
