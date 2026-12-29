# CookNote

Application mobile **React Native CLI** 100 % **offline-first** pour gérer ses recettes étudiantes à petit budget, ajuster les portions, générer sa liste de courses et tenir un carnet culinaire illustré (caméra, galerie et scan QR).

Projet réalisé individuellement dans un cadre universitaire.

> L'application est testée sur Android ; la configuration iOS (`AppIcon` et permissions dans `Info.plist`) est en place mais n'a pas été compilée.

---

## Stack & Choix techniques

* **React Native `0.89.1`** + **TypeScript strict** (`strict: true`, `noUncheckedIndexedAccess: true`, zéro `any`, zéro `@ts-ignore`).
* **Navigation** : `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`.
  * **Pourquoi React Navigation ?** Il s'intègre directement avec React Native CLI, utilise les transitions natives via `react-native-screens`, permet de typer strictement tous les écrans et paramètres (`ParamList`), et facilite le rendu conditionnel Public (`AuthStack`) / Privé (`AppTabs` + `Profile` + `QRScannerModal`) sur `currentUserId` sans empiler l'écran de connexion dans l'historique.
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
* **Splash screen & Icônes** : `react-native-bootsplash` synchronisé avec la réhydratation des 5 stores (`useAppHydration`) + icône adaptative Android (`mipmap-anydpi-v26`) et icône iOS (`AppIcon.appiconset`).

---

## Architecture du projet

```text
CookNote/
├── assets/
│   ├── bootsplash/          # Ressources générées par react-native-bootsplash
│   ├── data/recipes.json    # Catalogue local de 20 recettes (r-001 à r-020)
│   └── images/recipes/      # 20 photos locales bundlées (.jpg)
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
│   └── utils/               # crypto, validators, guards, scaleQuantity, fileStorage, recipeImages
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

### Générer l'APK release
* **Windows (PowerShell) :**
```powershell
cd android
.\gradlew.bat assembleRelease
```
* **Linux / macOS :**
```bash
cd android && ./gradlew assembleRelease
```
* Emplacement de l'APK généré : `android/app/build/outputs/apk/release/app-release.apk`

### Vérifications qualité
```powershell
npx tsc --noEmit
npm test
npm run lint
```

---

## Captures d'écran

| Écran | Aperçu |
| --- | --- |
| Connexion | ![Connexion](docs/screenshots/connexion.png) |
| Découvrir | ![Découvrir](docs/screenshots/decouvrir.png) |
| Détail recette | ![Détail recette](docs/screenshots/detail.png) |
| Formulaire recette | ![Formulaire recette](docs/screenshots/formulaire.png) |
| Liste de courses | ![Liste de courses](docs/screenshots/courses.png) |
| Carnet culinaire | ![Carnet culinaire](docs/screenshots/carnet.png) |
| Profil | ![Profil](docs/screenshots/profil.png) |
| Thème sombre | ![Thème sombre](docs/screenshots/theme-sombre.png) |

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
* `feature/*` / `fix/*` : branches de travail mergées en `--no-ff` vers `develop`.
