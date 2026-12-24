# Tensiomètres et bracelets connectés : point technique et état de la préparation

## Comment ça marche
- Un tensiomètre connecté mesure comme un appareil classique, puis envoie le résultat par **Bluetooth basse consommation (BLE)**.
- Les appareils qui respectent le standard Bluetooth SIG exposent le **service « Blood Pressure » (0x1810)**. La caractéristique **0x2A35 « Blood Pressure Measurement »** contient : une octet de drapeaux, la systolique, la diastolique et la pression moyenne (nombres IEEE-11073 SFLOAT sur 2 octets), puis, selon les drapeaux, l'horodatage, le pouls, l'identifiant d'utilisateur et l'état de la mesure. L'unité est mmHg ou kPa (drapeau).
- Le navigateur peut lire ce service avec l'API **Web Bluetooth** : `navigator.bluetooth.requestDevice` puis abonnement aux notifications de 0x2A35.

## Limites à connaître
- **Web Bluetooth** fonctionne sur Chrome et Edge (Android, Windows, macOS, Linux) mais **pas sur iPhone/iPad** (Safari et les navigateurs iOS ne l'acceptent pas) ni sur Firefox. Une application mobile native serait nécessaire pour l'iPhone.
- Beaucoup d'appareils grand public (certaines marques, la plupart des bracelets) utilisent un **protocole propriétaire** et leur propre application : ils ne sont pas lisibles par une page web. Il faut choisir un modèle qui annonce le profil Bluetooth « Blood Pressure » standard.
- Le premier appairage demande le geste de l'utilisateur (une fenêtre du navigateur liste les appareils proches).
- Les bracelets gonflables et poignets sont moins fiables que les appareils de bras ; l'ESC 2024 recommande des appareils de bras **validés** (liste de dispositifs validés, par exemple stridebp.org). À faire valider par le Dr Didagbe.

## Ce qui est déjà prêt dans le code
- `lib/bluetooth.js` : décodage d'une mesure 0x2A35 (SFLOAT, mmHg ou kPa, pouls) et lecture depuis le navigateur (non branchée à l'interface).
- `lib/mesure-service.js` : une seule fonction `enregistrerMesure` pour toute mesure, avec un champ `source` (`manuelle` ou `bluetooth`) ; les alertes et notifications au médecin sont identiques.
- Base de données : colonne `mesure.source` et table `appareil` (type, marque, modèle, protocole, identifiant) pour mémoriser les appareils d'un patient.
- Interface : carte « Tensiomètre connecté » dans le profil patient, désactivée (« bientôt disponible »).

## Étapes restantes
1. Choisir 1 ou 2 modèles validés compatibles avec le profil standard et les tester avec le décodeur.
2. Brancher `lireDepuisAppareil()` à un bouton du profil et à la saisie (pré-remplir systole, diastole, pouls ; le patient confirme avant l'envoi).
3. Ajouter une action serveur qui appelle `enregistrerMesure` avec `source: "bluetooth"` et mémorise l'appareil dans `appareil`.
4. Marquer visiblement les mesures automatiques dans l'historique et le dossier médecin.
5. Décider avec le médecin de l'accueil des mesures aberrantes (mouvement, brassard mal placé).
