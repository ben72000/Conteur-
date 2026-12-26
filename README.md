# Conteur

Lit tes ePub à voix haute, avec une voix par personnage. Aucune bibliothèque externe, aucun serveur à toi.

## Installer sur l'iPhone
Toute l'application tient dans `index.html`.
1. Décompresse le zip.
2. Dans ton dépôt GitHub : Add file, Upload files. Envoie les cinq fichiers placés à la racine : `index.html`, `sw.js`, `manifest.webmanifest`, `icone-180.png`, `icone-512.png`. Ils remplacent les anciens. Le dossier `sources` est facultatif.
3. Attends une ou deux minutes, ferme Conteur complètement, puis rouvre-le.
4. Dans Réglages, tout en bas, tu dois lire « version 1.1 ».

Première installation : Settings, Pages, branche `main`, dossier `/ (root)`, puis ouvre l'adresse dans Safari et choisis Partager, Sur l'écran d'accueil.

N'envoie jamais tes livres ni ta clé Azure dans le dépôt.

## Modifier le code
Le code reste rangé par modules dans `sources/js/` : `livre`, `analyse`, `voix`, `ui`, `lecteur.js`, `base.js`.
`node sources/assembler.mjs` réunit le tout dans `index.html`, qu'il ne faut pas modifier à la main. Tests : `npm test` dans `sources`.

## Limites connues
- Les ePub avec DRM ne s'ouvrent pas.
- L'attribution des répliques suit des règles : elle se trompe parfois. Touche le nom affiché au-dessus des commandes pour corriger.
- Avec les voix de l'appareil, la lecture s'arrête quand l'écran se verrouille.
- Avec Azure, le surlignage est estimé à l'intérieur d'un passage de plusieurs phrases.
- Effacer les données de Safari ou l'application efface les livres.
