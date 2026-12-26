# Conteur

Lit tes ePub à voix haute, avec une voix par personnage. Aucune bibliothèque externe, aucun serveur à toi.

## Installer sur l'iPhone
1. Décompresse le zip et envoie le contenu du dossier `conteur` dans un dépôt GitHub, en gardant les sous-dossiers.
2. Dans le dépôt : Settings, Pages, branche `main`, dossier `/ (root)`.
3. Ouvre l'adresse dans Safari, puis Partager, Sur l'écran d'accueil.

N'envoie jamais tes livres ni ta clé Azure dans le dépôt. Ils restent dans l'application, sur ton téléphone.

## Organisation
- `js/livre/` : ouverture des ePub et des textes
- `js/analyse/` : dialogues et personnages
- `js/voix/` : moteurs de voix et distribution des rôles
- `js/ui/` : réglages, voix, correction
- `js/lecteur.js` : enchaînement de la lecture
- `js/base.js` : stockage sur l'appareil
- `tests/` : `npm test`

Après toute modification du code, change `VERSION` dans `sw.js`, sinon le téléphone garde l'ancienne version.

## Limites connues
- Les ePub avec DRM ne s'ouvrent pas.
- L'attribution des répliques suit des règles : elle se trompe parfois. Touche le nom affiché au-dessus des commandes pour corriger.
- Avec les voix de l'appareil, la lecture s'arrête quand l'écran se verrouille.
- Avec Azure, le surlignage est estimé à l'intérieur d'un passage de plusieurs phrases.
- Effacer les données de Safari ou l'application efface les livres.
