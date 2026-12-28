# Conteur

Lit tes ePub et tes PDF à voix haute, avec une voix par personnage. Aucun serveur à toi. Seule bibliothèque : PDF.js (Mozilla, licence Apache 2.0), embarquée pour lire les PDF.

## Installer sur l'iPhone
L'application tient dans `index.html`. Les deux fichiers `pdf-…` ne servent qu'à ouvrir les PDF.
1. Décompresse le zip.
2. Dans ton dépôt GitHub : Add file, Upload files. Envoie les sept fichiers placés à la racine : `index.html`, `sw.js`, `manifest.webmanifest`, `icone-180.png`, `icone-512.png`, `pdf-lecteur.js`, `pdf-moteur.js`. Ils remplacent les anciens. Le dossier `sources` est facultatif.
3. Attends une ou deux minutes, ferme Conteur complètement, puis rouvre-le.
4. Dans Réglages, tout en bas, tu dois lire « version 1.10 ».

Première installation : Settings, Pages, branche `main`, dossier `/ (root)`, puis ouvre l'adresse dans Safari et choisis Partager, Sur l'écran d'accueil.

N'envoie jamais tes livres ni tes clés dans le dépôt.

## Langues
Français, anglais (américain et britannique) et russe ont leurs propres règles de dialogue et de ton. La langue est reconnue d'après le texte ; tu peux la corriger dans Voix, « Langue du livre ». Les autres langues sont lues avec la bonne voix, mais sans règles adaptées.

## Traduire un livre
Accueil, Options d'un livre, « Traduire » (ou Voix, « Traduire ce livre »). La traduction est un livre à part, lisible dès son premier chapitre, et exportable en ePub depuis ses Options.
- Azure Traducteur : sur portal.azure.com, crée une ressource « Traducteur » (Translator), niveau F0, puis copie la clé 1 et la région. 2 millions de caractères gratuits par mois. Ce n'est pas la même clé que celle des voix.
- Groq, OpenRouter, Gemini : mêmes clés que pour l'analyse par IA.

## Résumer un livre
Accueil, Options d'un livre, « Résumé » (ou Voix, « Résumé sans révélation »). L'IA lit tout le livre, écrit un résumé dans sa langue, puis le relit pour retirer ce qui dévoilerait l'intrigue. Mêmes clés que pour l'analyse par IA. Gemini lit de très longs passages d'un coup ; Groq est plus lent. On peut mettre en pause, reprendre, et changer de service en route.

## Qui est qui
Accueil, Options d'un livre, « Personnages » (ou Voix, « Fiches des personnages », ou pendant la lecture en touchant le nom affiché au-dessus des commandes). L'IA présente chaque personnage : qui c'est, rôle, caractère, liens. Ce qui lui arrive ensuite reste caché derrière un bouton. Le résumé et les fiches partagent la même lecture du livre : le second est donc bien plus rapide.

## Analyse par IA (gratuite, facultative)
Dans un livre : Voix, puis « Analyse par IA ».
- Groq : clé sur console.groq.com/keys, gratuit et sans carte, mais lent.
- OpenRouter : clé sur openrouter.ai/keys, modèles gratuits, 50 passages par jour.
- Mistral a retiré l'API de son offre gratuite en novembre 2026 (erreur 402) : il n'est plus proposé.
- Gemini : clé sur aistudio.google.com. Lis ses conditions d'usage avant.
- Copier-coller : aucune clé, un chapitre à la fois, avec l'assistant de ton choix.

## Sauvegarde
Réglages, puis « Sauvegarder ou restaurer ma bibliothèque ». Le fichier contient les livres, la progression, les marque-pages, les voix et les analyses, mais ni les clés ni le son.

## Modifier le code
Le code reste rangé par modules dans `sources/js/` : `livre`, `analyse`, `voix`, `ui`, `lecteur.js`, `progression.js`, `base.js`.
`node sources/assembler.mjs` réunit le tout dans `index.html`, qu'il ne faut pas modifier à la main. Tests : `npm test` dans `sources`.

## Limites connues
- Les ePub avec DRM ne s'ouvrent pas.
- Les PDF scannés (images de pages) et ceux protégés par un mot de passe ne peuvent pas être lus. Tableaux et formules sont lus à la suite : regarde la page d'origine.
- La sauvegarde garde le texte des PDF, pas leurs pages d'origine : ajoute à nouveau le PDF pour les retrouver.
- L'attribution des répliques suit des règles : elle se trompe parfois. Touche le nom affiché au-dessus des commandes pour corriger.
- Avec les voix de l'appareil, la lecture s'arrête quand l'écran se verrouille.
- Avec Azure, le surlignage est calé sur les silences du son : un léger décalage reste possible.
- Le ton est déduit de mots du récit et de la réplique : l'ironie ou les sous-entendus lui échappent. Touche le nom affiché pour le corriger.
- Les voix d'acteurs (Soleil, Marc, Harper, Grant) sont en préversion chez Microsoft et peuvent changer.
- Effacer les données de Safari ou retirer l'application de l'écran d'accueil peut effacer les livres et la progression.
- La progression reste sur l'appareil : elle n'est pas partagée entre deux téléphones.
