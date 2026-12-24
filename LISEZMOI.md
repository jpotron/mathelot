# Mathelot — l’archipel des maths

Jeu pour téléphone : l’enfant choisit sa classe (CP, CE1, CE2, CM1, CM2, 6e) et voyage d’île en île avec Pi le poulpe en répondant à des questions de maths.

**Jouer : https://jpotron.github.io/mathelot/** · **Application Android : https://github.com/jpotron/mathelot/releases/latest**

Sur le PC, sans connexion : double-cliquer sur `Jouer sur PC.cmd`.

## Comment ça marche

- **Neuf îles** : nombres, calcul mental, opérations posées, fractions, monnaie et décimaux, mesures, géométrie, problèmes, logique et données.
- **300 modèles de questions**, dont 109 propres au CP, fabriquent chaque énoncé au hasard ; le jeu retient les 9 000 dernières questions posées à l’enfant et ne les repose pas.
- **18 paliers** (3 par classe, de -3 au début du CP à 14 à la fin de la 6e). Le jeu vise environ quatre réussites sur cinq : il monte quand tout va bien, redescend quand les erreurs s’accumulent, jusqu’au CP s’il le faut, et ne dépasse pas la classe de l’enfant de plus d’un an.
- **Au CP**, les questions, les indices et les explications sont lus à voix haute (réglable par enfant dans l’espace parents) ; pas de fractions ni de décimaux : doubles, moitiés et partages, euros entiers, heures entières.
- **Une erreur** donne un indice et un deuxième essai, puis l’explication. Une notion ratée revient plus tard.
- **Récompenses** : perles, chapeaux, 32 animaux à collectionner, grades, défi éclair d’une minute.
- **Espace parents** (bouton en haut à droite) : semaine, niveau par domaine, points à travailler, changement de classe, copie de sauvegarde.
- La progression reste sur l’appareil (`localStorage`, avec une copie de secours). Rien n’est envoyé sur Internet. Plusieurs enfants possibles.

## Fichiers

- `js/moteur.js` paliers, adaptation, choix des questions · `js/q-*.js` les modèles, un fichier par île (le CP a les siens : `q-cp-nombres.js` et `q-cp-monde.js`) · `js/base.js` réponses et vérification · `js/dessins.js` figures
- `js/questions.js` saisie à l’écran · `js/jeu.js` écrans · `js/creatures.js` Pi, animaux, îles · `js/sauvegarde.js` · `js/sons.js`

## Contrôles

- `npm test` : fabrique des questions pour chaque modèle, refait les calculs, puis simule des enfants de chaque niveau.
- `http://localhost:8790/outils/galerie.html?d=formes&sol=1` : tous les modèles d’une île en images, avec leurs réponses.
- `outils/robot.js` : joue tout seul dans la page (mode d’emploi en tête du fichier).
- **À chaque mise à jour publiée**, changer `JEU` dans `sw.js` ; un nouveau fichier doit être ajouté à sa liste.

## Application Android

`android/fabriquer.sh` (Git Bash) fabrique `Mathelot.apk` sur le PC en quelques secondes. L’application affiche le jeu en ligne, donc toujours à jour ; sans réseau, elle utilise la copie qu’elle contient, à la même adresse et avec la même progression. On ne la refabrique que si `android/` change (augmenter `V` dans le script), ou de temps en temps pour rafraichir la copie. La clé de signature est dans `E:\JM\Outils\Android\cle` : à sauvegarder, jamais dans le dépôt.

Mettre l’APK en ligne : `gh release create v1.3 Mathelot.apk --title "Mathelot 1.3"`. Le QR code reste valable : il mène toujours à la dernière version.

## Programmes suivis

- CP, CE1 et CE2 : [cycle 2, BO n° 41 du 31 octobre 2024](https://www.education.gouv.fr/bo/2024/Hebdo41/MENE2415135A)
- CM1, CM2 et 6e : [cycle 3, BO n° 16 du 17 avril 2025](https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A)
