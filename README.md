# TP4 Médiathèque

## Etape 0

### Experimentations
* E0.1 *
Dans `App.tsx`, l'affectation `const n: number = "abc"` est invalide en TypeScript. La page peut s'afficher lors d'un lancement avec Vite seul, car le runtime JavaScript accepte la chaîne, mais `npm run typecheck` signale une erreur de type et `npm run build`, qui lance d'abord `tsc -b`, s'arrête donc sur cette erreur sans générer le build.

* E0.2 *
Après avoir renommé `VITE_API_URL` en `API_URL` dans `.env` sans relancer Vite, `import.meta.env.API_URL` reste indéfini car Vite n'a pas rechargé les variables d'environnement. Après redémarrage de Vite, `API_URL` reste également indéfini : les variables destinées au client doivent commencer par `VITE_`. Le nom d'origine est remis ensuite.

* E0.3 *
Avec `strictPort: true`, le second `npm run dev` échoue car le port 5173 est déjà occupé. Une fois `strictPort` retiré, Vite utilise automatiquement un autre port disponible, généralement 5174.

* E0.4 *
`GET http://localhost:3001/users` et `GET http://localhost:5173/api/users` renvoient tous les deux le statut 403 avec `{ "error": "forbidden" }`. Le premier accès joint directement l'API, tandis que le second passe par le proxy Vite. Dans la console, le `POST /api/login` avec les identifiants fournis renvoie 200 avec les données publiques de l'utilisateur :
 `({"id":"u2","email":"lea@mediatheque.fr","name":"Léa Martin","role":"member"})`. 

* E0.5 *
Avec `--delay 2000`, chaque réponse attend environ 2 secondes avant d'arriver (vs 4.43ms sans delay). La durée de la requête se lit dans l'onglet Réseau du navigateur, dans la colonne **Timing**. 

### Question
* Q0.1 *
Le proxy évite d'appeler directement l'API depuis le navigateur : il retire le préfixe `/api`, masque l'origine de l'API côté code frontend et simplifie les problèmes liés aux origines/CORS en développement. En production, il faut prévoir un véritable proxy serveur ou reverse proxy, ou configurer une URL publique de l'API, puis ses règles CORS.

* Q0.2 *
L'alias est déclaré dans `vite.config.ts` pour que Vite résolve les imports comme `@/composant` pendant le développement et le build. Il est déclaré dans le `tsconfig` pour que TypeScript résolve ces mêmes imports et n'affiche pas d'erreur de module introuvable ou de chemins. Si seul Vite manque l'alias, TypeScript comprend peut-être l'import mais Vite échoue au bundling ; si seul le `tsconfig` manque l'alias, Vite peut bundler mais l'éditeur ou TypeScript peut signaler que le module est introuvable.

* Q0.3 *
`react` et `react-dom` sont des `dependencies`, car ils sont nécessaires à l'exécution de l'application. `json-server` est une `devDependency`, car il sert uniquement au serveur simulé et à l'environnement de développement. `tailwindcss` et son plugin Vite sont des `devDependencies`, car le CSS est généré au build et n'a pas besoin du compilateur Tailwind dans les dépendances de production. `zod` est une `dependency` car il est utilisé dans le code exécuté par l'application pour valider des données.

* Q0.4 *
`tsc -b && vite build` lance d'abord le contrôle de types du projet puis construit l'application. `vite build` seul peut transpiler le TypeScript avec esbuild sans effectuer les vérifications strictes de types de TypeScript. Dans E0.1, `tsc -b` détecte donc que `"abc"` ne peut pas être affecté à `number`, alors que `vite build` seul ne considére pas cela comme bloquant.

* Q0.5 *
Il ne faut pas ajouter cette clé dans `.env` avec le préfixe `VITE_`, ni directement dans le navigateur : Vite expose toutes les variables `VITE_*` dans le bundle côté client. La clé serait donc visible par n'importe quel utilisateur et pourrait être utilisée à notre insu. Il faut conserver le secret côté serveur, via une variable d'environnement sans préfixe `VITE_`, et faire passer les appels payants par une route backend/proxy sécurisé.

## Etape 1

### Experimentations
* E1.1 *
L'ajout de `"poesie"` à `GENRES` oblige `GENRE_LABELS` à fournir une clé supplémentaire à cause de `satisfies Record<Genre, string>`. Le contrôle TypeScript signalera le manque sur `GENRE_LABELS`au niveau du `satisfies`

* E1.2 *  
`This syntax is not allowed when 'erasableSyntaxOnly' is enabled`
L'ajout d'un `enum` dans `book.ts` est interdit par l'option `erasableSyntaxOnly: true` du `tsconfig`. TypeScript renvoie une erreur indiquant que les éléments TypeScript non effaçables ne sont pas autorisés avec cette option.

* E1.3 *
Sans `as const`, `GENRES` devient un tableau mutable de chaînes génériques au lieu d'une liste de littéraux. `Genre` ne représente donc plus uniquement les sept genres attendus mais un `string`, et les contrôles de complétude sur `GENRE_LABELS` deviennent moins précis.

* E1.4 *
Dans `db-corrompu.json`, le livre n°2 contient `"1857"` sous forme de chaîne au lieu d'un nombre. Zod reçoit donc un type incorrect pour `year`. Le message « Année obligatoire » provient de l'erreur définie sur `z.number("Année obligatoire")`, qui couvre aussi une valeur absente ou d'un autre type.

* E1.5 *
Avec `toISOString().slice(0, 10)`, la date locale du 1er janvier 2026 à 0 h 30 à Paris peut être convertie en `2025-12-31` après passage en UTC. C'est dû au décalage horaire : l'horloge locale correspond au 31 décembre en UTC.

* E1.6 *
`BookSchema.parse({})` lance une exception Zod dès qu'une donnée est invalide. `BookSchema.safeParse({})` ne lance pas d'erreur et renvoie un objet contenant `success: false` puis les détails dans `error`. On utilise `parse` quand une entrée doit impérativement être valide et qu'une exception est acceptable -> Exemple : On veut emprunter un livre et la requête doit échouer si le livre est invalide. On utilise `safeParse` pour afficher ou traiter proprement des erreurs de validation -> Exemple : on a un formulaire d'edit et on veut mettre en rouge tous les champs invlaide d'un formulaire.

### Question
* Q1.1 *
Le type `Book` est généré automatiquement par Zod avec `z.infer<typeof BookSchema>`. Il reprend donc la forme décrite par le schéma. Le seul endroit où les champs, leurs types et leurs contraintes sont déclarés est le schéma Zod ; les types dérivés évitent la duplication nécessaire dans l'ancien modèle avec un type `Card` plus un prédicat manuel `isCard`.

* Q1.2 *
`BookInputSchema` décrit les données saisies dans le formulaire, tandis que `BookSchema` décrit les données complètes renvoyées par l'API. Le formulaire ne doit jamais envoyer `id`, `borrowedBy` ni `dueDate` : ces champs sont attribués ou maintenus par l'API.

* Q1.3 *
Les chaînes ISO sont faciles à stocker en JSON, sont indépendantes des implémentations JavaScript de `Date` et permettent d'obtenir un format lisible et portable. Elles sont aussi validées précisément avec Zod avant conversion ou utilisation si nécessaire.

* Q1.4 *
Créer les formateurs hors des fonctions évite de recréer les instances `Intl.DateTimeFormat` à chaque appel. `timeZone: "UTC"` garantit que `formatDate("2026-12-09")` ne soit pas décalée d'un jour selon le fuseau du navigateur.

* Q1.5 *
Avec `Record<string, string>`, il est possible d'oublier un genre sans que TypeScript le détecte. On perd aussi la vérification que les clés correspondent exactement aux genres, ainsi que les garde-fous de complétude offerts par `satisfies Record<Genre, string>`.

## Etape 2

### Experimentations
* E2.1 *
Sans `key` sur `BookCard`, React affiche un avertissement dans la console indiquant qu'une liste d'éléments doit avoir une `key`. `npm run lint` peut aussi signaler l'élément comme problématique via la règle des clés React.

* E2.2 *
Avec `{SAMPLE_BOOKS.length && <BookGrid ... />}`, la page affiche zéro lorsque `SAMPLE_BOOKS` devient un tableau vide, car une expression `&&` retourne directement `0` quand la longueur vaut zéro et React affiche « 0 ». Il faut préférer une condition booléenne avec `SAMPLE_BOOKS.length > 0 && ...`, ou utiliser un rendu via ternaire.

* E2.3 *
On voit 2 asteriques parce que chaque rendu réutilise ou reçoit à nouveau les mêmes objets du tableau. 2 asterisques supplémentaire apparaissent à chaque rendu. En développement, le Strict Mode peut provoquer un rendu supplémentaire, donc davantage d'étoiles peuvent apparaître qu'en production. Sans le StrictMode, seul 1 asterisque apprait à chaque rendu.

* E2.4 *
Renommer l'import ou la fonction sans renommer l'usage provoque une erreur TypeScript  `Property 'bookCard' does not exist on type 'JSX.IntrinsicElements'`. Sans la majuscule, le component est perçu comme du html et la balise bookcard n'existe pas.

* E2.5 *
Avec `children: ReactNode` obligatoire, `<Panel title="Catalogue" />` est invalide en TypeScript : `Property 'children' is missing in type '{ title: string; }' but required in type 'PanelProps'` C'est cohérent avec l'usage prévu du composant, même si React pourrait recevoir un rendu vide pour un composant dont les enfants sont optionnels.

### Question
* Q2.1 *
Un composant est la fonction réutilisable `BookCard`. Un élément React est la description produite par une expression JSX comme `<BookCard book={book} />`. Une instance désigne ici une occurrence du composant rendue par React ; pour un composant fonctionnel, ce n'est pas une instance de classe. `BookCard` est défini une fois, mais la liste crée 6 éléments React `BookCard`, donc 6 occurrences rendues. Chacune produit un élément HTML `<article>`.

* Q2.2 *
`Availability` reçoit seulement `borrowedBy` et `dueDate` grâce à `Pick<Book, "borrowedBy" | "dueDate">`, ce qui réduit les données nécessaires et documente clairement son contrat. On peut donc l'utiliser avec n'importe quel objet contenant ces deux champs, par exemple un résumé emprunté extrait d'un formulaire ou d'une réponse API.

* Q2.3 *
`key={book.id}` donne à chaque carte une identité stable liée à son livre. L'index peut changer si la liste est filtrée ou réordonnée, ce qui peut réutiliser le mauvais état ou produire des rendus incorrects. L'identifiant est donc plus fiable.

* Q2.4 *
`sm:grid-cols-2` active deux colonnes dès le breakpoint `sm`. `lg:grid-cols-4` passe à quatre colonnes dès le breakpoint `lg`. En dessous de `sm`, la grille reste sur une colonne ; en réduisant la fenêtre puis en augmentant sa largeur, on observe 1, 2 puis 4 colonnes.

## Etape 3

### Experimentations
* E3.1 *
Avec `let showDetails = false`, la variable est recréée à `false` à chaque rendu, et son changement au clic ne déclenche aucun rendu React. Le bouton ne peut donc pas conserver l'état ouvert ni afficher les détails.

* E3.2 *
Le `console.log(filters.q)` affiche l'ancienne valeur. Une mise à jour du state demande un prochain rendu ; la variable `filters` du gestionnaire correspond à l'état capturé par le rendu courant.

* E3.3 *
Avec l'index comme clé, React réutilise l'instance liée à la première position. Après le tri « Plus récents », c'est donc le livre maintenant en première position qui apparaît ouvert, même si ce n'est plus le même livre. Une clé `book.id` lie l'état à l'identité du livre.

* E3.4 *
Stocker la liste filtrée dans un state et la recalculer dans un effet provoque un rendu avec l'ancienne liste, puis un autre après la mise à jour de state. Le lint signale la mise à jour de state directement dans un effet. Il vaut mieux calculer la liste pendant le rendu : la donnée est dérivée des livres et des filtres, et cela évite un state redondant ainsi que des rendus supplémentaires.

* E3.5 *
L'affichage peut sembler identique au premier rendu, mais appeler `BookCard({ book })` directement contourne le mécanisme de composants React. Les hooks de `BookCard` sont alors exécutés comme s'ils appartenaient à `BookGrid`. Quand la recherche change le nombre de livres, le nombre d'appels à `useState` change aussi et React signale une erreur sur l'ordre ou le nombre de hooks.

* E3.6 *
Avec le plugin React Compiler, React DevTools peut afficher le badge `Memo` pour les composants optimisés par le compilateur. Sans le plugin, ce badge lié au Compiler disparaît après redémarrage de Vite. Il faut remettre le plugin ensuite.

### Question
* Q3.1 *
Le state des filtres vit dans `App`, car `App` doit fournir les valeurs à `CatalogFilters` et utiliser ces mêmes valeurs pour calculer la liste et le compteur. Si le state restait dans `CatalogFilters`, `App` ne pourrait pas filtrer le catalogue sans remonter les changements.

* Q3.2 *
`showDetails` ne concerne que l'affichage d'une carte. En le gardant dans chaque instance de `BookCard`, chaque bouton contrôle indépendamment les détails de son propre livre, sans faire gérer cet état à `App`.

* Q3.3 *
La forme fonctionnelle reçoit toujours l'état précédent le plus récent, y compris si plusieurs mises à jour sont regroupées. Avec `setFilters({ ...filters, ...changes })`, `filters` peut provenir d'une ancienne fermeture ; des changements rapprochés peuvent alors écraser une mise à jour précédente.

* Q3.4 *
`parseGenre` vérifie la chaîne reçue et retombe sur `"tous"` si elle ne correspond à aucun genre. Avec `as Genre`, TypeScript ferait confiance à l'affirmation sans vérifier la valeur à l'exécution : une option inconnue serait considérée comme un genre valide et pourrait faire disparaître les résultats du filtre.

## Etape 4

### Experimentations
* E4.1 *
En développement, React Strict Mode peut démarrer puis nettoyer puis redémarrer l'effet, donc deux requêtes `books` partent au chargement initial. C'est volontaire : cela aide à repérer les effets qui ne sont pas correctement nettoyés. Le drapeau `ignore` n'empêche pas la première requête réseau ; il empêche seulement sa réponse de modifier l'état après le nettoyage.

* E4.2 *
TypeScript signale que la fonction `async` renvoie une `Promise`, alors que l'effet doit renvoyer `void` ou une fonction de nettoyage. React doit pouvoir exécuter immédiatement le nettoyage retourné par l'effet ; on lance donc la tâche asynchrone dans l'effet, puis on traite son résultat.

* E4.3 *
Sans `ignore`, une réponse lente d'une ancienne sélection peut arriver après la sélection courante et remplacer les livres affichés. Le contenu peut alors ne plus correspondre au genre montré par le `<select>`. Avec `ignore`, le nettoyage de l'effet marque l'ancienne requête comme périmée et son résultat est ignoré.

* E4.4 *
Avec `/bookz`, l'API renvoie une erreur HTTP 404, affichée par l'écran d'erreur avec son statut et son code s'il est fourni. Sans le test `!response.ok`, le corps d'erreur serait traité comme une réponse de livres : la validation du schéma échouerait et afficherait plutôt « Réponse inattendue du serveur », en perdant l'information de statut et de code.

* E4.5 *
Avec `db-corrompu.json`, la validation de la réponse échoue à cause des données invalides, l'écran affiche « Réponse inattendue du serveur » et la console contient l'erreur Zod détaillée. `check-db.ts` signale les mêmes problèmes directement dans le fichier, avant de démarrer l'interface.

* E4.6 *
Le linter signale que `genre` manque dans les dépendances de l'effet. L'application ne relance alors pas la requête quand le genre change et conserve les livres chargés pour l'ancienne sélection.

### Question
* Q4.1 *
L'union discriminée assure qu'un seul état cohérent est représenté à la fois. Par exemple, elle rend impossible un état où `isLoading` est vrai tout en ayant simultanément une erreur et une liste de livres présentées comme valides.

* Q4.2 *
Le linter reproche à cette ligne de déclencher immédiatement une nouvelle mise à jour de state dans un effet, ce qui peut provoquer un rendu supplémentaire en cascade. L'état de chargement peut être déduit de l'absence de résultat correspondant au genre et à la tentative actuels, sans cette mise à jour synchrone.

* Q4.3 *
Oui, revenir à un genre déjà affiché relance une requête et le chargement réapparaît, car le hook ne garde aucun cache. Pour une application en production, il faudrait notamment un cache et une déduplication des requêtes, une stratégie d'invalidation/rafraîchissement, une annulation réseau, ainsi qu'une politique de retry et de pagination.

* Q4.4 *
Le statut HTTP distingue les catégories d'échec et le code métier identifie précisément la cause. L'écran de connexion peut traiter un `401 invalid_credentials`, et les écrans d'ajout ou d'emprunt peuvent afficher les conflits `isbn_taken`, `already_borrowed` ou `loan_limit`.

## Etape 5

### Experimentations
* E5.1 *
Sans `genre` dans la clé, toutes les sélections partagent la même entrée du cache : les livres affichés restent ceux de la première requête, car modifier la fonction `queryFn` ne suffit pas à déclencher une nouvelle requête. Les devtools n'affichent qu'une entrée `books`.

* E5.2 *
Par défaut, TanStack Query réessaie trois fois après la requête initiale : quatre requêtes partent au total. Le délai exponentiel entre les essais est d'environ 1, 2 puis 4 secondes. L'option `retry` règle le nombre de tentatives ; `retryDelay` règle leur délai.

* E5.3 *
Au retour sur « sf », les données en cache s'affichent tout de suite et « Chargement… » ne revient pas. Comme `staleTime` vaut zéro par défaut, elles sont considérées périmées et une nouvelle requête part en arrière-plan. Les devtools indiquent des données stale et une requête fetching.

* E5.4 *
Au retour sur l'onglet, TanStack Query peut relancer les requêtes périmées. Avec `staleTime: 10_000`, les données restent fraîches pendant dix secondes : si on revient avant, aucune requête de focus ne part ; après ce délai, elles peuvent être rechargées.

* E5.5 *
Au chargement, une seule requête `books` part : le catalogue et `BookTotal` demandent tous deux la même clé `["books", "list", "tous"]`. TanStack Query partage l'entrée et déduplique la requête en cours.

* E5.6 *
Le problème de réponses arrivant dans le désordre ne revient pas à l'écran : chaque genre a sa propre clé et sa propre entrée cache. Une réponse lente met à jour le cache de son genre, sans remplacer les résultats du genre actuellement sélectionné.

### Question
* Q5.1 *
TanStack Query prend en charge le cache, l'état loading/error/success, les nouvelles tentatives et l'association des réponses à leur clé de requête. Le drapeau `ignore`, l'union d'état manuelle et le compteur `attempt` du hook ne sont donc plus nécessaires.

* Q5.2 *
`isPending` signifie qu'il n'y a pas encore de données pour cette requête. `isFetching` signifie qu'une requête est en cours, y compris un rafraîchissement en arrière-plan. En revenant sur « sf » dans E5.3, `isPending` est faux et `isFetching` est vrai.

* Q5.3 *
`staleTime` indique combien de temps les données sont considérées fraîches ; `gcTime` indique combien de temps une entrée inactive reste en cache avant d'être supprimée. Un long `staleTime` serait risqué pour une donnée qui change souvent et doit rester à jour, comme la disponibilité des livres empruntables.

* Q5.4 *
La factory centralise les clés et fonctions de requête pour éviter les divergences entre composants, garantit qu'ils partagent la même entrée de cache et profite de l'inférence de types fournie par `queryOptions`.

## Etape 6

### Experimentations
* E6.1 *
Avec un `<a href>`, le navigateur charge à nouveau tout le document au lieu d'effectuer une navigation côté client. Le cache en mémoire de TanStack Query est perdu et les entrées ne sont plus présentes dans les devtools après le rechargement ; les requêtes nécessaires repartent ensuite. `Link` évite ce rechargement.

* E6.2 *
Sans `<Outlet />`, le layout affiche toujours l'en-tête mais n'affiche aucun contenu de route, donc `/catalogue` semble vide sous l'en-tête.

* E6.3 *
`bookId` est de type `string | undefined`. Le routeur ne peut pas garantir statiquement la présence du paramètre : il provient de l'URL à l'exécution, qui peut ne pas correspondre à la route attendue.

* E6.4 *
Quand je teste le bouton "retour au catalogue" me renvoit à la page cataloge en gardant le filtre sf.
Le bouton retour du navigateur me fait quitter la page.

* E6.5 *
En rouvrant la fiche, « Chargement du livre… » ne réapparaît généralement pas : TanStack Query réutilise les données déjà en cache pour la clé de ce livre. La requête peut quand même repartir en arrière-plan, car le cache est immédiatement considéré stale par défaut.

### Question
* Q6.1 *
Pour `/catalogue/12`, le routeur associe le parent `path: "/"` puis l'enfant `path: "catalogue/:bookId"`. `RootLayout` affiche l'en-tête et l'`Outlet`; l'enfant `BookPage` lit l'identifiant 12 et affiche la fiche.

* Q6.2 *
Le routeur est créé une seule fois hors des composants pour conserver la même instance, son historique et sa configuration entre les rendus. Le recréer à chaque rendu pourrait réinitialiser ou perturber la navigation.

* Q6.3 *
`Link` navigue vers une route interne sans recharger le document. `NavLink` fait la même chose et fournit en plus l'état actif pour son style. `useNavigate` déclenche une navigation depuis le code, par exemple après la réussite d'une action, plutôt que de rendre un lien cliquable.

* Q6.4 *
`replace` remplace l'entrée `/` par `/catalogue` dans l'historique au lieu d'ajouter une nouvelle entrée. Sans lui, le bouton précédent pourrait revenir sur `/`, qui redirigerait aussitôt vers `/catalogue`.

## Etape 7

### Experimentations
* E7.1 *
Oui. Les filtres sont encodés dans l'URL et les liens vers la fiche puis vers le catalogue conservent sa query string. Le retour à la liste retrouve donc le genre, le tri, la recherche et la page sélectionnés, même dans un nouvel onglet. Le bouton "retour" et le retour via le navigateur réinitialise les filtres.

* E7.2 *
Avec `.catch()`, `genre=poesie`, `page=-3` et `sort=prix` sont remplacés à la lecture par les valeurs par défaut : tous les genres, page 1 et tri par titre. Sans le `.catch()` de `genre`, Zod lève une erreur pendant le rendu et le composant `RouteError` l'affiche via `ErrorView`.

* E7.3 *
Avec `replace: true`, chaque frappe remplace l'entrée courante de l'historique ; précédent ne remonte pas caractère par caractère dans la recherche. Avec `replace: false`, chaque frappe ajoute une entrée et précédent parcourt les valeurs successives de « fond ». `replace: true` est plus pratique pour une saisie continue.

* E7.4 *
Avec `placeholderData: keepPreviousData`, l'ancienne page reste visible en transparence pendant le chargement de la suivante. Sans cette option, la nouvelle clé de requête n'a pas encore de données : la grille disparaît et l'indicateur de chargement s'affiche.

* E7.5 *
Sans `filters` dans la clé, toutes les recherches, tous les genres, tris et pages partagent la même entrée. Changer les paramètres de l'URL ne déclenche pas la bonne requête et l'écran peut montrer les résultats de la sélection précédente. C'est plus grave qu'à l'étape 5, car plusieurs dimensions de recherche et de pagination sont confondues dans une seule entrée.

* E7.6 *
« fondation » contient neuf caractères : sans délai anti-rebond, une requête peut partir pour chacun des neuf préfixes saisis. Chaque réponse intermédiaire peut être utile pour une recherche progressive, mais seule la dernière correspond à la recherche complète demandée.

### Question
* Q7.1 *
L'URL peut être saisie, modifiée, partagée ou venir d'un ancien lien ; elle n'est donc pas fiable, même si l'application l'a créée à l'origine. Zod garantit des valeurs valides et des valeurs par défaut prévisibles.

* Q7.2 *
Un filtre peut réduire le nombre de pages ou modifier leur contenu. Revenir à la page 1 évite de rester sur une page qui n'existe plus pour le nouveau résultat et d'afficher une liste vide à tort.

* Q7.3 *
Le filtrage côté client donne des résultats immédiats sur un petit catalogue déjà chargé. Le filtrage côté serveur réduit les données transférées et le travail du navigateur, ce qui convient à un catalogue volumineux. Il n'y a pas de seuil universel : cela dépend du poids des livres, du réseau et des appareils ; la pagination devient utile dès que charger ou afficher tout le catalogue devient coûteux.

* Q7.4 *
Avec `useSuspenseQuery`, chaque nouvelle valeur de recherche crée une nouvelle requête qui peut suspendre le catalogue et afficher le fallback de chargement à chaque frappe. L'interface clignoterait pendant la saisie au lieu de conserver la page précédente.

## Etape 8

### Experimentations
* E8.1 *
Le linter signale l'import interdit dans `shared/` avec le message « shared/ ne dépend d'aucune feature ». Un composant partagé ne doit pas dépendre du domaine des livres.

* E8.2 *
L'import direct `@/features/books/api/queries` est refusé : une feature ne doit pas accéder aux fichiers internes d'une autre. L'import public `@/features/books` est autorisé pour récupérer `bookQueries`. Le fichier temporaire `features/loans/tmp.ts` est supprimé après l'essai.

* E8.3 *
L'alias vers `@/features/books/api/queries` n'est pas accepté à l'intérieur de la feature books, alors que le chemin relatif `../api/queries` l'est. Cela distingue les imports internes de l'API publique et limite le couplage aux détails d'implémentation.

### Question
* Q8.1 *
Le découpage par feature regroupe l'API, les composants, les routes et les types d'une même fonctionnalité. Pour supprimer une fonctionnalité entière, on peut retirer son dossier au lieu de chercher et supprimer ses morceaux dispersés dans `components/`, `hooks/` et `api/`.

* Q8.2 *
`shared/` doit rester indépendant des features pour être réutilisable par toutes et éviter les dépendances circulaires. S'il dépendait d'une feature, ce ne serait plus du code réellement partagé et l'ajout ou la suppression de cette feature pourrait casser le socle commun.

* Q8.3 *
`features/books/index.ts` définit l'API publique de la feature, et les règles de lint imposent aux autres features de passer par cet index. Les fichiers internes, comme `api/books.ts`, ne sont donc pas un contrat externe pour elles et peuvent évoluer sans prévenir leurs consommateurs. L'application suit aussi cette convention en important la feature par son index.

## Etape 9

### Experimentations
* E9.1 *
En ouvrant une fiche sans l'avoir préchargée, la requête démarre dès le clic, dans le loader. Le catalogue reste affiché pendant l'attente et la barre fine apparaît en haut. La fiche est rendue une fois les données en cache.

* E9.2 *
Le survol déclenche le préchargement. En cliquant dans les 10 secondes, le cache est encore frais et aucune deuxième requête ne part. Après 20 secondes, les données sont stale : la fiche s'affiche depuis le cache et une nouvelle requête de rafraîchissement part. C'est `staleTime: 10_000` qui détermine cette différence.

* E9.3 *
L'erreur « boom » est affichée par `RouteError` sous l'en-tête. Sans l'`errorElement` de la route sans chemin, l'erreur remonte à la frontière par défaut du routeur et le layout, notamment son en-tête, n'est plus affiché autour de l'erreur.

* E9.4 *
Oui, la fiche finit par s'afficher : le `<Suspense>` du layout affiche son spinner pendant le chargement. On perd le chargement avant le rendu de la route et le traitement du 404 dans le loader qui affiche précisément « Ce livre n'existe pas. ».

### Question
* Q9.1 *
Avec `useEffect`, la requête démarre après le premier rendu. Avec `useQuery`, elle démarre au montage du composant. Avec un loader, elle démarre pendant la navigation, avant que la route cible soit rendue.

* Q9.2 *
Le loader place le livre dans le cache partagé. `BookPage` lit ensuite la même entrée avec `useSuspenseQuery`, sans refaire une requête immédiate. Les autres opérations, comme l'emprunt, pourront invalider cette entrée et mettre à jour les vues qui l'utilisent.

* Q9.3 *
`data` est un `Book`, pas `Book | undefined` : `useSuspenseQuery` suspend tant que la requête est en cours et transmet l'erreur à la frontière en cas d'échec. Le composant ne continue donc son rendu qu'avec des données.

* Q9.4 *
Le catalogue garde `useQuery` pour gérer explicitement les états de chargement et d'erreur, et conserver la page précédente pendant les changements de filtres grâce à `placeholderData`. La fiche est une navigation dédiée : le loader prépare les données avant son rendu, ce qui convient à `useSuspenseQuery` et évite un écran de chargement dans la fiche.

## Etape 10

### Experimentations
* E10.1 *
Zustand avertit que le résultat du sélecteur change à chaque lecture : l'objet `{ user }` est recréé même si `user` n'a pas changé, ce qui peut provoquer des rendus en boucle. `useShallow` de `zustand/react/shallow` mémorise le résultat tant que ses propriétés restent égales.

* E10.2 *
`mediatheque-auth` contient l'état persisté avec l'utilisateur (`id`, `email`, `name`, `role`) sous `state`, ainsi que la version Zustand. Le rôle `admin` passe le schéma, mais `/emprunts` est réservé aux membres : `RequireAuth` redirige donc vers `/catalogue`. Cela reste modifiable côté client ; l'API doit authentifier la session et vérifier le rôle côté serveur sur chaque action protégée.

* E10.3 *
La valeur `"superadmin"` ne passe pas `UserSchema`, donc la session est ignorée et `user` revient à `null`. C'est le `safeParse` du `merge` dans `store.ts` qui rejette cette donnée.

* E10.4 *
Sans `defaultValue={state.email}`, après l'échec de l'action le formulaire réinitialise ses champs non contrôlés et l'e-mail saisi disparaît. `defaultValue` le restaure depuis le nouvel état renvoyé par l'action.

* E10.5 *
Non. `useFormStatus()` appelé dans `LoginPage` ne suit pas le formulaire que ce composant crée : il ne lit que le statut d'un formulaire parent. Le bouton doit être dans `SubmitButton`, un composant enfant du formulaire.

* E10.6 *
On arrive sur `/catalogue` : l'URL externe ne commence pas par un chemin interne accepté. Ce contrôle évite une redirection ouverte vers un site contrôlé par un tiers, utilisable pour tromper l'utilisateur.

### Question
* Q10.1 *
Ce sont des états globaux côté client : la session utilisateur est partagée entre les routes, et le thème entre tous les composants. Zustand permet de les lire depuis n'importe quelle feature sans ajouter un provider Context à l'arbre, avec des sélecteurs et une persistance déjà intégrée.

* Q10.2 *
Le localStorage est une donnée externe modifiable par l'utilisateur dans les outils du navigateur ou par du JavaScript exécuté sur la même origine. Zod empêche un objet mal formé ou un rôle inconnu de devenir l'état de session, mais ne prouve pas l'identité de l'utilisateur.

* Q10.3 *
Un cookie `httpOnly` est préférable pour un jeton de session, car le JavaScript ne peut pas le lire et l'exfiltrer aussi facilement en cas de XSS. Il faut aussi configurer `Secure`, `SameSite` et les protections CSRF adaptées. Le localStorage est directement accessible au JavaScript.

* Q10.4 *
Les Actions React 19 gèrent directement la soumission par `FormData` et le statut pending, sans bibliothèque supplémentaire, ce qui suffit à ce formulaire simple. React Hook Form devient intéressant pour des formulaires plus complexes, avec davantage de validations et de champs.

* Q10.5 *
Oui : l'effet synchronise React avec une API externe au rendu, la classe `dark` sur `document.documentElement`. Contrairement à E3.4, il ne recalcule pas une donnée dérivée pour la stocker en state ; il applique une préférence à une ressource du navigateur.

## Etape 11

### Experimentations
* E11.1 *
Sans `onSuccess`, le serveur a bien enregistré l'emprunt, mais la fiche, le compteur et la liste gardent leurs anciennes données en cache. Elles deviennent stale après le `staleTime` de 10 secondes, mais ne se rechargent pas toutes seules : il faut une nouvelle requête, un retour sur la page ou une invalidation.

* E11.2 *
La requête d'emprunt reçoit un 409 `already_borrowed`, donc le message « Quelqu'un vient d'emprunter ce livre. » s'affiche. Comme `onSuccess` ne s'exécute pas, la fiche garde son ancienne disponibilité. Avec `onSettled`, le cache est invalidé même après l'échec ; la fiche recharge le livre et affiche qu'il est emprunté. Il faut ensuite remettre la base à zéro, API arrêtée.

* E11.3 *
Avec le délai, le livre disparaît de « Mes emprunts » immédiatement grâce à la mise à jour optimiste, avant la réponse du serveur. Si l'API est arrêtée, l'erreur déclenche le retour à la liste précédente et le message d'échec apparaît.

* E11.4 *
Sans `onError`, le livre reste retiré du cache après l'échec. `onSettled` invalide bien les données, mais l'API arrêtée ne peut pas renvoyer la vraie liste ; l'invalidation ne restaure donc pas la photo prise avant la mutation.

* E11.5 *
`splice` modifie directement le tableau qui sert aussi de photo précédente. Au rollback, cette photo est déjà modifiée et le livre ne revient pas. Le principe en jeu est l'immutabilité : produire un nouveau tableau au lieu de muter l'ancien.

* E11.6 *
Deux PATCH peuvent partir : le premier réussit, le second reçoit normalement 409 `already_borrowed`. L'emprunt est bien effectué, mais le message « Quelqu'un vient d'emprunter ce livre. » peut s'afficher pour la seconde tentative. `disabled` évite ce double envoi.

### Question
* Q11.1 *
Le compteur est dérivé des données du serveur, pas une préférence ou un état d'interface local. La query key `borrowedBy(userId)` permet de le partager et de le rafraîchir avec le cache TanStack Query après un emprunt ou un retour.

* Q11.2 *
`["books"]` est un préfixe commun : il cible les listes paginées, les fiches et les listes d'emprunts. Les queries actives sont rechargées tout de suite ; les queries inactives sont marquées stale et seront rechargées quand elles seront utilisées à nouveau.

* Q11.3 *
Un emprunt peut être refusé par le serveur si un autre lecteur vient de prendre le livre ou si la limite est atteinte ; l'interface attend donc sa confirmation. Un retour est optimiste pour que le livre disparaisse immédiatement, avec rollback si le serveur refuse l'opération.

* Q11.4 *
`cancelQueries` arrête une lecture déjà en cours avant de modifier le cache. Sans cette annulation, sa réponse, basée sur l'ancienne liste, pourrait arriver après la suppression optimiste et réafficher le livre avant que le retour soit confirmé.

* Q11.5 *
Le code métier stable (`already_borrowed`, `loan_limit`) permet au client de choisir un message français adapté sans dépendre d'un texte d'erreur serveur. L'API garde la décision métier, tandis que le client contrôle la présentation et la localisation.

## Etape 12

### Experimentations
* E12.1 *
Sans `valueAsNumber`, React Hook Form transmet l'année comme une chaîne. `z.number()` la rejette et affiche « Année obligatoire » : c'est la même cause qu'en E1.4, où l'année du JSON était `"1857"` au lieu du nombre `1857`.

* E12.2 *
Un ISBN existant est valide côté client, puis le serveur le refuse avec 409 `isbn_taken` et le formulaire affiche « Cet ISBN est déjà au catalogue ». Un ISBN dont la clé de contrôle est fausse est refusé immédiatement par Zod avec « Clé de contrôle invalide » ; aucune requête n'est envoyée.

* E12.3 *
Non. `mutate()` lance la mutation sans renvoyer sa promesse ; le gestionnaire se termine aussitôt et `isSubmitting` repasse à faux pendant que la requête continue. Le formulaire peut alors envoyer plusieurs créations.

* E12.4 *
Dans le formulaire, les champs enregistrés sont non contrôlés : la frappe modifie le DOM et React Hook Form lit leur valeur sans refaire `BookForm` ni ses champs à chaque caractère. Dans la recherche, chaque frappe met à jour l'URL : `CatalogPage`, `CatalogFilters`, `BookGrid` et ses cartes sont rendus de nouveau, et une requête de recherche est déclenchée.

* E12.5 *
L'ouverture admin télécharge un chunk JavaScript séparé contenant `AdminPage`. Il n'est demandé qu'au premier rendu de la route : Léa est redirigée par `RequireAuth` avant que le composant lazy soit rendu, donc elle ne télécharge pas ce chunk.

* E12.6 *
Cliquer sur « Titre » donne le focus au champ associé par le `htmlFor` du label. Après une erreur, le champ porte `aria-invalid="true"` et `aria-describedby` pointe vers l'élément du message d'erreur ; ces attributs annoncent l'état invalide et son explication aux technologies d'assistance.

### Question
* Q12.1 *
Un seul fichier : `features/books/api/schemas.ts`. `BookInputSchema` porte la règle d'année, et le type `BookInput` ainsi que `BookSchema` en héritent ; le formulaire et les validations de réponse utilisent ces schémas.

* Q12.2 *
Le serveur doit valider à nouveau car un client peut être modifié, contourner sa validation ou envoyer une requête directe. L'unicité ne peut être garantie que par le serveur, qui voit la base partagée et peut arbitrer deux créations concurrentes.

* Q12.3 *
Les Actions React 19 conviennent à la connexion, un formulaire simple transmis en `FormData` avec un état d'action et un statut pending. React Hook Form est adapté au formulaire d'administration : il gère plusieurs champs, leur état et les erreurs par champ, et s'intègre à Zod avec `zodResolver`.

## Etape 13

### Experimentations
* E13.1 *
Radix rend le contenu dans un portail sous `document.body`, à l'écart de la page. Un portail déplace les nœuds DOM, pas leur arbre React : `BookForm` reste un descendant logique de `QueryClientProvider` et reçoit son contexte.

* E13.2 *
Tab fait circuler le focus dans la modale sans le laisser passer derrière. Échap ferme la modale et Radix rend le focus au bouton « Nouveau livre » qui l'a ouverte.

* E13.3 *
La fausse modale est coupée par `overflow-hidden` et contrainte par le contexte créé par `transform`. `createPortal` la place sous `document.body`, hors de ce parent : elle n'est plus rognée par lui et son positionnement fixe se rapporte à la fenêtre.

* E13.4 *
`cn("px-2 text-sm", "px-4")` supprime la classe Tailwind en conflit et garde `text-sm px-4`. La concaténation simple conserve `px-2` et `px-4` ; l'ordre de l'attribut ne décide pas de la cascade, et les règles CSS générées font gagner `px-4`.

* E13.5 *
Le document déclarait `lang="en"` alors que l'interface est en français. Je l'ai remplacé par `lang="fr"` pour que les technologies d'assistance utilisent la bonne langue.

### Question
* Q13.1 *
L'avantage est de pouvoir adapter directement le composant et son style au projet. L'inconvénient est que l'équipe possède ce code et doit intégrer elle-même ses corrections et évolutions.

* Q13.2 *
Radix est headless : il fournit le comportement et l'accessibilité, mais l'application écrit le style et la présentation. MUI fournit des composants déjà stylés et cohérents, plus rapides à utiliser mais plus opinionnés.

* Q13.3 *
Le CSS-in-JS au runtime calcule et injecte des styles pendant l'exécution, ce qui ajoute du travail au navigateur et peut augmenter le coût de rendu. Tailwind génère ses styles à la compilation et les classes utilisées sont appliquées sans moteur CSS-in-JS à l'exécution.

## Etape 14

### Experimentations
* E14.1 *
Le test de l'erreur 500 du catalogue peut dépasser son délai : sans `retry: false`, TanStack Query réessaie plusieurs fois avec des attentes croissantes avant d'afficher l'erreur. Un test doit échouer rapidement plutôt que subir les délais de production.

* E14.2 *
`getByRole` cherche immédiatement et lève une erreur si l'élément n'est pas encore rendu. `findByRole` attend son apparition de façon asynchrone, ce qui convient aux données chargées par requête.

* E14.3 *
Le test de filtre par genre qui vérifie aussi `?genre=sf` détecte le bug : l'URL change, mais avec une query key qui ignore les filtres la requête/résultat n'est pas correctement actualisé. Ce test vérifie un comportement observable important, pas seulement la présence de code.

* E14.4 *
MSW signale qu'une requête n'a aucun handler, avec une erreur du type « intercepted a request without a matching request handler ». Dans MSW 3, `onUnhandledFrame: "error"` transforme les requêtes oubliées en erreurs explicites au lieu de les laisser passer silencieusement.

* E14.5 *
Avec le bug `toISOString`, le test de `toIsoDate` à 0 h 30 échoue en Europe/Paris car la conversion UTC renvoie la veille. En UTC, il passe par hasard. C'est pour cela que le test fixe le fuseau horaire plutôt que de dépendre de la machine.

* E14.6 *
Les handlers ajoutés par `server.use` pour le 500 restent actifs et peuvent faire échouer des tests suivants qui s'attendent à la réponse normale. `server.resetHandlers()` restaure les handlers initiaux après chaque test.

### Question
* Q14.1 *
MSW intercepte les requêtes au niveau réseau : les tests couvrent ensemble la construction de l'URL, `fetch`, la lecture des réponses, la validation Zod et la logique des composants. Avec un mock de `books.ts`, ces comportements d'intégration et le contrat HTTP ne seraient plus testés.

* Q14.2 *
Les rôles et labels représentent l'interface accessible, comme le font les lecteurs d'écran. Les tests résistent donc mieux aux changements de classes et de structure interne et vérifient que les éléments sont correctement exposés.

* Q14.3 *
Un client neuf évite que le cache, les erreurs, les tentatives ou les données d'un test contaminent le suivant. Chaque test part d'un état déterministe.

* Q14.4 *
Les tests de format et de schémas sont unitaires. Les tests de routes, formulaires, mutations et interactions avec MSW sont des tests d'intégration. Playwright couvrirait encore le vrai navigateur, les styles/layouts, le focus et clavier de la modale, les routes réelles, les proxies et le parcours complet contre un serveur démarré.

## Etape 15

* Q15.B1 *

La recherche est conservée dans un state local pendant la frappe. Le hook partagé `useDebounced` attend 300 ms sans saisie avant d'écrire la valeur dans l'URL avec `replace`, ce qui déclenche une seule requête pour la valeur finale au lieu d'une par caractère. Le champ reste réactif et un changement d'URL remonte le champ avec sa valeur synchronisée.

* Q15.B2 *

La page « Nouveautés » utilise `useInfiniteQuery` pour charger les livres triés par année décroissante, huit à la fois. « Charger plus » récupère la page suivante et conserve les livres déjà affichés.

* Q15.B3 *

Le parcours Playwright se connecte comme Tom, emprunte Fondation, vérifie sa présence dans « Mes emprunts », puis le rend. La configuration démarre l'API sur une copie temporaire de `db.seed.json` et Vite ; la base de développement n'est donc pas modifiée.

* Q15.B4 * 

Un toast apparait à l'emprunt, le rendu et l'ajout

* Q15.B5 *

Le catalogue choisit le libellé avec `Intl.PluralRules("fr")`. `new Intl.PluralRules("fr").select(0)` vaut `"one"`, tandis que `new Intl.PluralRules("en").select(0)` vaut `"other"` : les catégories grammaticales dépendent de la langue.

