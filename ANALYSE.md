# ElevenReader : fonctionnement et équivalent dans Conteur

ElevenReader est un logiciel fermé. Cette analyse part de sa documentation publique (décembre 2026) ; son code n'a pas été consulté. Les lignes marquées « déduit » sont des hypothèses techniques.

| Étape | ElevenReader | Source | Conteur |
|---|---|---|---|
| 1. Import | ePub, PDF, DOCX, TXT, pages web, scan | documenté | ePub et TXT (`js/livre/`) |
| 2. Découpage | chapitres puis courts passages envoyés un à un | déduit | `phrases()` dans `js/analyse/dialogues.js` |
| 3. Personnages | détection des personnages, voix suggérées d'après leur description | documenté | règles du dialogue français : tirets, guillemets, incises, alternance |
| 4. Synthèse | modèle Eleven v4 | documenté | un moteur interchangeable (`js/voix/`) |
| | exécuté sur leurs serveurs | déduit | sur le téléphone, ou Azure si tu l'actives |
| 5. Lecture | surlignage, passages suivants préparés d'avance | déduit | `js/lecteur.js` |
| 6. Hors connexion | téléchargement avec l'abonnement Ultra | documenté | passages Azure gardés sur l'appareil |

## Ce qui ne se reproduit pas
Le modèle de voix d'ElevenLabs est leur vrai avantage : il n'est pas public. Leur catalogue de livres et leurs voix de comédiens non plus.

## Les moteurs de voix possibles

| Moteur | Naturel | Indépendance | État |
|---|---|---|---|
| Voix de l'appareil | moyen | totale | intégré |
| Azure, ta ressource | très bon | dépend de Microsoft à la création du son | intégré, facultatif |
| Supertonic 3, modèle ouvert | à écouter | totale après téléchargement | non intégré |

Supertonic 3 parle français avec 10 voix, mais ses fichiers pèsent environ 398 Mo. Safari sur iPhone ferme les pages qui utilisent trop de mémoire, et des modèles plus petits le font déjà planter. La voie sérieuse sur iPhone est une application native, ou un ordinateur qui prépare les fichiers audio.

## Ajouter un moteur
Crée un fichier dans `js/voix/` avec les mêmes fonctions que `appareil.js` (`voix`, `unites`, `preparer`, `debloquer`, `dire`, `stop`, `vitesse`), déclare-le dans `distribution.js`, ajoute-le aux réglages et à la liste de `sw.js`. Le reste ne change pas.
