# CookNote

Application mobile **React Native CLI** 100 % **offline-first** pour gérer ses recettes étudiantes à petit budget, ajuster les portions, générer sa liste de courses et tenir un carnet culinaire illustré (caméra, galerie et scan QR).

---

## Stack & Choix techniques

* **React Native `0.89.1`** + **TypeScript strict** (`strict: true`, `noUncheckedIndexedAccess: true`, zéro `any`, zéro `@ts-ignore`).
* **Navigation** : `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`.
  * Flux Public (`AuthStack`) / Privé (`AppTabs` + `Profile` + `QRScannerModal`) piloté par rendu conditionnel sur `currentUserId`.
* **État & Persistance locale** : `zustand` + `react-native-mmkv` v4 (`zustandMmkvStorage`) sur 5 stores isolés par utilisateur :
  * `useAuthStore` (comptes locaux avec mot de passe haché en SHA-256 salé via `js-sha256`)
  * `useRecipesStore` (catalogue, recette du jour, recherche, recettes personnelles, simulation d'erreurs)
  * `useFavoritesStore`
  * `useShoppingStore` (liste de courses par recette avec fusion des doublons non cochés)
  * `useJournalStore` (entrées du carnet culinaire + statistiques)
* **Caméra, Galerie & Fichiers** :
  * `react-native-vision-camera` v4 (capture photo + scanner QR `cooknote://recipe/<id>`)
  * `react-native-image-picker` (sélection galerie)
  * `@dr.pogodin/react-native-fs` (copie permanente dans `DocumentDirectoryPath/cooknote_photos`)
* **Splash screen & Icône** : `react-native-bootsplash` synchronisé avec la réhydratation des 5 stores (`useAppHydration`) + icônes adaptées (`mipmap-*`).

---

## Architecture du projet

```text
CookNote/
├── assets/
│   ├── bootsplash/          # Ressources générées par react-native-bootsplash
│   └── data/recipes.json    # Catalogue local de 20 recettes (r-001 à r-020)
├── __tests__/               # Suites de tests unitaires Jest
├── src/
│   ├── components/          # Atomic Design (atoms, molecules, organisms, templates)
│   ├── hooks/               # useDebounce, useAppHydration
│   ├── navigation/          # AuthStack, AppTabs, RootNavigator, types.ts
│   ├── repositories/        # recipeRepository.ts (Promises, délai 300-800 ms, isRecipe)
│   ├── screens/             # auth, discover, myRecipes, shopping, journal, profile
│   ├── store/               # storage.ts + 5 stores Zustand persistés MMKV
│   ├── theme/               # ThemeContext, colors, spacing, typography
│   ├── types/               # user, recipe, shopping, journal
│   └── utils/               # crypto, validators, guards, scaleQuantity, fileStorage
└── App.tsx
```

---

## Installation & Commandes

### Prérequis
* Node.js `>= 22.11.0`
* Android Studio / Android SDK + JDK configurés pour React Native CLI

### Lancer l'application
```powershell
npm install
npm run android
```

### Vérifications qualité
```powershell
npx tsc --noEmit
npm test
```

---

## Scénario de test QR Code

Le scanner QR (`Carnet` → `Scanner un QR`) reconnaît les QR codes au format :

```text
cooknote://recipe/r-001
```

* `r-001` correspond à **Pâtes au thon** dans `assets/data/recipes.json` (et fonctionne pour `r-001` à `r-020` ainsi que les recettes créées par l'utilisateur).

---

## Workflow Git Flow

* `main` : jalons validés (S1, S2, S3).
* `develop` : branche d'intégration.
* `feature/*` : branches de fonctionnalités mergées en `--no-ff` vers `develop`.
