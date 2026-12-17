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