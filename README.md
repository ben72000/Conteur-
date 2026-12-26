# Conteur

Lit tes ePub à voix haute, avec une voix par personnage. Aucune bibliothèque externe, aucun serveur à toi.

## Installer sur l'iPhone
Toute l'application tient dans `index.html`.
1. Décompresse le zip.
2. Dans ton dépôt GitHub : Add file, Upload files. Envoie les cinq fichiers placés à la racine : `index.html`, `sw.js`, `manifest.webmanifest`, `icone-180.png`, `icone-512.png`. Ils remplacent les anciens. Le dossier `sources` est facultatif.
3. Attends une ou deux minutes, ferme Conteur complètement, puis rouvre-le.
4. Dans Réglages, tout en bas, tu dois lire « version 1.4 ».

Première installation : Settings, Pages, branche `main`, dossier `/ (root)`, puis ouvre l'adresse dans Safari et choisis Partager, Sur l'écran d'accueil.

N'envoie jamais tes livres ni tes clés dans le dépôt.

## Analyse par IA (gratuite, facultative)
Dans un livre : Voix, puis « Analyse par IA ».
- Mistral : crée un compte et une clé sur console.mistral.ai, mode gratuit. Dans Admin panel, Privacy, tu peux désactiver l'utilisation de tes données pour l'entraînement.
- Gemini : clé sur aistudio.google.com. Lis ses conditions d'usage avant.
- Copier-coller : aucune clé, un chapitre à la fois, avec l'assistant de ton choix.

## Sauvegarde
Réglages, puis « Sauvegarder ou restaurer ma bibliothèque ». Le fichier contient les livres, la progression, les marque-pages, les voix et les analyses, mais ni les clés ni le son.

## Modifier le code
Le code reste rangé par modules dans `sources/js/` : `livre`, `analyse`, `voix`, `ui`, `lecteur.js`, `progression.js`, `base.js`.
`node sources/assembler.mjs` réunit le tout dans `index.html`, qu'il ne faut pas modifier à la main. Tests : `npm test` dans `sources`.

## Limites connues
- Les ePub avec DRM ne s'ouvrent pas.
- L'attribution des répliques suit des règles : elle se trompe parfois. Touche le nom affiché au-dessus des commandes pour corriger.
- Avec les voix de l'appareil, la lecture s'arrête quand l'écran se verrouille.
- Avec Azure, le surlignage est calé sur les silences du son : un léger décalage reste possible.
- Le ton est déduit de mots du récit et de la réplique : l'ironie ou les sous-entendus lui échappent. Touche le nom affiché pour le corriger.
- Les voix d'acteurs (Soleil, Marc, Harper, Grant) sont en préversion chez Microsoft et peuvent changer.
- Effacer les données de Safari ou retirer l'application de l'écran d'accueil peut effacer les livres et la progression.
- La progression reste sur l'appareil : elle n'est pas partagée entre deux téléphones.
