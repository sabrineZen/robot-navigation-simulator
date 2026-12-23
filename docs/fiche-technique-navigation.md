# Fiche technique — Robot Navigation Simulator

## Objectif

Le simulateur permet à un robot de rejoindre une destination sur une grille carrée en évitant les obstacles. Les trois niveaux utilisent la même grille de **60 × 60 cases** et le même moteur de recherche. Le niveau choisi active les règles et les informations adaptées.

## Fonctionnalités par niveau

| Niveau | Fonctionnement |
| --- | --- |
| Facile | L’utilisateur place des obstacles fixes, observe le chemin trouvé et lance le robot. Les obstacles ne peuvent pas être modifiés pendant le déplacement. |
| Intermédiaire | L’utilisateur peut ajouter ou retirer des obstacles pendant le déplacement. Le chemin est recalculé immédiatement à partir de la position actuelle du robot. Des obstacles aléatoires peuvent aussi être générés. |
| Difficile | Reprend les fonctions du niveau intermédiaire et affiche les mesures du calcul : longueur du chemin, cases explorées, durée de recherche et nombre d’obstacles. |

Le pseudo saisi dans le menu est transmis à la page du niveau par l’état de navigation et enregistré dans `sessionStorage`. Il est affiché en haut de chaque niveau; la valeur enregistrée permet aussi de le retrouver après un rechargement de la page.

## Algorithme retenu : A*

Chaque déplacement vers une case voisine coûte **1**. Le robot ne se déplace qu’en haut, en bas, à gauche ou à droite. A* évalue les cases avec :

```text
f(n) = g(n) + h(n)
```

- `g(n)` est la distance réelle déjà parcourue depuis le robot.
- `h(n)` est la distance de Manhattan estimée jusqu’à la destination : `|ligne - ligneDestination| + |colonne - colonneDestination|`.
- `f(n)` donne la priorité de traitement. En cas d’égalité, la file privilégie la case dont `g(n)` est le plus grand, ce qui tend à poursuivre la progression vers la destination.

La distance de Manhattan ne surestime jamais la distance restante dans une grille à quatre directions et à coût uniforme. Elle est donc **admissible** : A* renvoie un chemin de longueur minimale si un chemin existe. Les obstacles peuvent allonger le détour, mais ne compromettent pas cette garantie.

### Pourquoi A* plutôt que Dijkstra ?

Dijkstra trouve lui aussi le chemin le plus court, mais il explore les cases selon leur distance depuis le départ, sans tenir compte de la direction de la destination. A* ajoute l’heuristique de Manhattan pour orienter la recherche vers celle-ci. Il conserve la garantie du plus court chemin tout en explorant généralement moins de cases. Dijkstra reste un bon choix si les coûts des déplacements varient; ici, tous les déplacements ont le même coût, donc A* est mieux adapté à l’objectif de rapidité.

## Structures de données

L’implémentation se trouve dans `src/utils/findShortestPath.js`.

- **Min-heap binaire** : garde la prochaine case la plus prometteuse accessible en `O(log n)` plutôt que de rechercher le minimum dans toute une liste.
- **`Float64Array`** : mémorise la meilleure distance connue depuis le départ pour chaque case.
- **`Int32Array`** : mémorise le parent de chaque case afin de reconstruire le chemin à la fin.
- **`Uint8Array`** : marque les cases déjà traitées.
- **`Set`** : représente les cases occupées par des obstacles et permet de vérifier rapidement si une case est bloquée.

Les coordonnées sont aplaties en un entier : `index = ligne × largeur + colonne`. Cela permet de stocker les données de chaque case dans des tableaux compacts. Les voisins sont générés en vérifiant les limites de la grille, ce qui empêche les déplacements de traverser les bords.

Pour `V` cases et `E` connexions entre cases, la recherche avec le tas a une complexité de l’ordre de `O((V + E) log V)` dans le cas général et utilise `O(V + E)` de mémoire. Sur une grille régulière, `E` est proportionnel à `V`; pour 60 × 60, cela représente 3 600 cases.

## Recalcul dynamique et affichage

L’algorithme est relancé lorsque la position du robot ou l’ensemble des obstacles change. Le nouveau calcul part de la position actuelle, et non de la position de départ. Le déplacement automatique suit la deuxième case du chemin recalculé; si aucun chemin n’existe, le robot s’arrête de progresser jusqu’à ce qu’une modification rende un itinéraire possible.

Le chemin est à la fois surligné dans la grille et dessiné par une ligne SVG. Les cases de départ, d’arrivée, du robot et les obstacles ont des styles distincts. La grille accepte la souris et les flèches du clavier.

## Où trouver les éléments

- `src/NavigationLevel.jsx` : interface partagée, état du robot, contrôles et comportements des niveaux.
- `src/NavigationLevel.css` : présentation de la grille, du chemin et des panneaux de contrôle.
- `src/utils/findShortestPath.js` : A*, file de priorité et reconstruction du chemin.
- `src/pages/EasyLevel.jsx`, `src/pages/MediumLevel.jsx`, `src/pages/HardLevel.jsx` : sélection de la configuration de niveau.
- `src/pages/Home.jsx` : saisie et transmission du pseudo.

## Mesure et limites

Le niveau difficile mesure la durée de chaque appel à A* avec `performance.now()`, le nombre de cases explorées et la moyenne des calculs de la session. Le budget moyen est calculé avec la formule donnée dans le sujet :

```text
T(m) = 60 + m × ln(m / 60) ms
```

Pour la grille actuellement utilisée (`m = 60`), le budget est donc de **60 ms**. La limite et la moyenne sont affichées côte à côte, ainsi qu’un indicateur précisant si la moyenne est respectée. Si la dimension de la grille est modifiée, le calcul du budget doit utiliser cette nouvelle dimension. Le temps dépend du navigateur, de l’ordinateur et de la configuration des obstacles; il faut donc vérifier la moyenne sur la machine de démonstration et avec plusieurs configurations. A* réduit habituellement les explorations, mais sa borne théorique reste proportionnelle à la taille de la grille dans les cas défavorables.
