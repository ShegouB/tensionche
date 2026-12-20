# Contribuer à TensionTché

Merci de votre intérêt. Ce projet manipule des données de santé : la rigueur passe avant la vitesse.

## Avant de commencer

- Lisez le [README](README.md), en particulier les règles d'alerte et la sécurité.
- Ouvrez une *issue* avant tout changement important, pour en discuter.
- N'ajoutez jamais de donnée réelle de patient : ni dans le code, ni dans les tests, ni dans les captures, ni dans les issues.

## Mettre en place l'environnement

```bash
npm install
cp .env.example .env.local     # renseigner une base PostgreSQL de test
npm run dev
npm run seed                   # comptes de démonstration, base de test uniquement
```

## Flux de travail

1. Créez une branche depuis `main` : `feature/nom-court`, `fix/nom-court` ou `docs/nom-court`.
2. Faites des commits petits et lisibles, à l'impératif et en français : `Ajoute le filtre par statut`, `Corrige le calcul du statut À relancer`.
3. Lancez le build et le test de bout en bout (voir le README) : `npm run build`, puis `python3 tests/e2e.py`.
4. Ouvrez une *pull request* avec : le problème traité, ce qui change, comment vous l'avez vérifié, une capture pour tout changement visuel.

## Règles à respecter

**Clinique**
- Les seuils et statuts (`lib/rules.js`, `lib/statut.js`) ne changent qu'avec l'accord d'un professionnel de santé. Indiquez-le dans la pull request.
- Un message adressé au patient ne pose jamais de diagnostic. Les symptômes renvoient toujours vers les urgences.

**Sécurité**
- Toute lecture ou écriture vérifie le rôle et l'appartenance patient ↔ médecin côté serveur.
- Pas de secret dans le dépôt. Les variables vont dans `.env.local`, jamais commité.
- Toute entrée utilisateur est validée côté serveur.

**Code**
- JavaScript, Next.js App Router. Composants serveur par défaut ; un composant client seulement si l'interaction l'exige.
- Pas de dépendance ajoutée sans raison ; justifiez-la dans la pull request.
- Noms de variables et textes d'interface en français.

**Interface**
- Mobile d'abord, utilisable par un patient novice.
- Respecter `prefers-reduced-motion` : toute animation doit pouvoir se couper.
- Contrastes suffisants ; l'état d'une mesure ne repose jamais sur la seule couleur (texte et icône en plus).

## Signaler un problème de sécurité

Ne l'ouvrez pas en issue publique. Contactez directement l'équipe du projet, avec les étapes pour reproduire, sans donnée réelle.

## Licence

La licence du dépôt reste à définir avec les porteurs du projet. En attendant, ne redistribuez pas le code sans leur accord.
