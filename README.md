# Open Sea School V3 · L’Archipel des savoirs

**Alpha bilingue** · Projet de KETH / BEKW-code. SheIsZoe, assistante de réalisation. Développement assisté par IA. [Crédits](CREDITS.md) · [Droits](RIGHTS.md) · [Licence](LICENSE).

[Télécharger le ZIP](https://github.com/SheIsZoe-art/open-sea-school-v3/archive/refs/heads/main.zip). Extraire le dossier entier et ouvrir **index.html** à la racine. Aucune installation, connexion, publicité, télémétrie ou inscription pour suivre les activités. Les liens externes nécessitent un réseau.

**English** · Download and extract the archive, open the top-level **index.html**, then choose English. Pick one of ten workshops or open Courses to browse 810 V2 activities. The log stays in the current browser. Use Export before changing device or folder. Importing a full V3 backup replaces the current log after confirmation.

## Alpha 4 · [Le chant de la baie](https://sheiszoe-art.github.io/open-sea-school-v3/?v=4#baie)

Commence par le quai ou les balises. Équilibre la grue, repère Mila à partir des distances mesurées, programme un itinéraire puis réponds à sa mélodie. La baie propose neuf variantes de la même aventure, chacune avec des mesures, un parcours et une mélodie. Le dernier atelier permet de composer une chanson. Les quatre étapes et la chanson sont enregistrées dans le carnet local par langue. Le son est facultatif. La grue représente un levier idéal, son inclinaison indique le sens du déséquilibre. Les balises fournissent des distances simulées. Le dialogue musical des baleines est une fiction.

**Tous les cours → Surprends-moi** privilégie les activités encore à réussir, respecte la tranche d’âge sélectionnée et évite les cinq dernières familles de jeux. Ce tirage peut changer de matière. **Corriger Pince** est disponible directement et en deuxième manche des défis d’association, de classement et de remise en ordre. La première erreur indique un élément à vérifier. L’essai suivant donne une piste plus précise.

**English** · Help Mila find her mother. Balance the crane, combine distance readings, program the crossing and transpose a tune. Switch to English from the menu. In All courses, Surprise me alternates interaction types across subjects. Correct Claw lets you repair a near-solution in matching, sorting and ordering activities.

## Alpha 3 · Retour sur le campus

Choisis une tranche d’âge facultative et touche une des neuf matières illustrées. Le catalogue présente dix jeux à la fois et garde les filtres au retour du plateau. Sur téléphone, ouvre **Menu** pour retrouver les dix escales, les aventures et le carnet. Le bouton **Rejouer** démarre une nouvelle partie du dernier cours consulté.

Les dessins du campus et du capitaine dans art/ et les vignettes dans illustrations.js reprennent les illustrations de KETH / BEKW-code intégrées à la V2. Les modes sans décor et adulte restent disponibles dans Mon confort.

## Jouer dès l’entrée

Depuis l’accueil, **Voir les 810 jeux** ouvre les jeux par matière et par âge indicatif. Sélectionne un titre pour agir sur son plateau. Les dix escales ouvrent aussi directement leur exercice. Les aides restent facultatives.

- **Comprendre** affiche le professeur du cours au-dessus du jeu. Fermer la fenêtre retrouve le plateau. Le professeur peut utiliser un autre exemple de la même notion.
- **Comment jouer ?** donne une piste de manipulation pour chacune des 25 familles. Annuler remonte les derniers états du plateau. Les gestes temporaires, sons et choix d’outils ne sont pas des coups.
- **Défi** enchaîne trois manches du même cours. Les paramètres varient lorsque le moteur le permet. Une coupe est enregistrée après trois réussites.
- **Créer à deux** transforme le plateau en jeu de mémoire sur un appareil partagé. Modifie le modèle, montre-le, masque-le, puis passe l’appareil pour qu’il soit reproduit. Ce mode libre ne rapporte aucun point.
- Changer de mode lance une nouvelle partie. Le carnet V3 conserve les essais validés, victoires, premières réponses sans aide pédagogique et coupes. Les parties en cours ne sont pas enregistrées.
- Les activités du catalogue utilisent les moteurs de la V2 intégrés dans la V3 via board.js et play.js. Les dix escales gardent leur propre progression en huit étapes.

**English** · Select Play to open a live board. Understand opens a tutor over your current board. Try three rounds for a cup or create a memory challenge for two on the same device. Changing mode starts a new game.

## Une première séance

1. Dans **Le banquet des marins**, explore les huit cases. Passe à **Corriger Pince** et explique pourquoi un huitième est plus petit qu’un quart du même gâteau.
2. Réussis le défi solo puis le changement de contexte sans ouvrir l’aide ni te tromper sur cet essai. Le carnet propose alors une révision après 24 h. Une réussite différée programme un rappel après sept jours. Ces états sont des indicateurs de jeu.
3. Dans **Cours**, cherche « fractions ». Chaque fiche V2 propose un jeu, une leçon guidée et un rappel écrit autoévalué. Les révisions choisies apparaissent dans le carnet.
4. Dans **Aventures**, choisis l’île Émeraude. À deux, alternez à chaque décision. Chaque récit comporte trois choix successifs avec indice et nouvelle tentative.
5. Dans **Classe**, sélectionne les disciplines et la durée. Imprime séparément fiche et corrigé. Dans **Atelier**, crée des cartes, échange leur fichier JSON et compare les réponses.
6. Dans **Confort**, essaie le mode adulte, les lignes courtes et la vue sans décor. Les réglages V3 ne pilotent pas les pages historiques.

## Données

Un carnet V3 par navigateur et emplacement selon le stockage local disponible. Les activités FR et EN sont suivies séparément. Le surnom est facultatif. Sur un appareil partagé, les notes et les réponses sont visibles. Ne pas saisir de données sensibles. Les exports sont des fichiers en clair. Les cartes exportées seules contiennent leurs questions et réponses. Le navigateur peut effacer ou isoler les données locales.

L’import V2 récupère les identifiants des missions gagnées ou notées 100 dans le catalogue actif. Ces repères historiques sont communs aux deux langues. Ils ne donnent aucune maîtrise V3. Les pages historiques disposent de leurs propres journaux. Les ZIP à l’intérieur de legacy sont les archives V2 d’origine.

## Développement

- Node 20+ · `node build.cjs` produit le catalogue et synchronise les manifestes des copies historiques. Point de départ [V2 5211982](https://github.com/SheIsZoe-art/open-sea-school-v2/tree/521198286bf13facf899b7cb75e6ca4be8780106).
- `npm install` puis `npm test` pour les tests avec Chrome installé. Aucun paquet requis pour jouer.
- `courses.js` contient les dix fiches bilingues. Dans chaque ligne figurent discipline, personnage, titre, question, trois explications, exemple, erreur, correction, création, début et fin de consigne, transfert. Les interactions et règles sont dans `labs.js`. Les aventures sont dans `app.js` et `voyages.js`. Le rappel libre utilise `recall.js`.
- Les changements V3 apportés aux copies V2 concernent les plateaux intégrés, les liens directs, l’isolation des données, l’ordre de démarrage et quelques traductions. Modifier les sources héritées avec prudence et régénérer le catalogue.

[État de la feuille de route et protocole de validation](ROADMAP.md). Prototype pédagogique à relire. Aucune accréditation, certification d’accessibilité ou efficacité pédagogique démontrée.

## Port Mirabelle

[Essayer la version pilote](renaissance/index.html). Les trois jeux abordent les fractions, la réflexion de la lumière et le calcul mental. Gagnez un fanion par lieu puis ouvrez le carnet pour allumer les lanternes. Les coquillages servent à meubler la maison.

Pour jouer hors connexion, décompressez l’archive et ouvrez `renaissance/index.html` dans un navigateur récent. La sauvegarde locale dépend du navigateur et peut être indisponible en navigation privée ou depuis un fichier local. Les résultats restent distincts de ceux du campus.

Switch to English in the island menu. Play without timers using the calm oven and turn-based sailing. The island has its own local save.
