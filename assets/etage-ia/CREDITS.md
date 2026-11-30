# Crédits et licences — prototype phase 1, chantier « étage IA »

## wllama (moteur d'inférence)

- **Paquet** : `@wllama/wllama`, **version 4.0.0**
- **Source** : registre npm officiel — https://www.npmjs.com/package/@wllama/wllama
  (tarball `wllama-wllama-4.0.0.tgz`, récupéré le 25 novembre 2026)
- **Dépôt** : https://github.com/ngxson/wllama — liaison WebAssembly de llama.cpp
  (https://github.com/ggerganov/llama.cpp) pour le navigateur.
- **Licence** : MIT — © 2024 Xuan Son NGUYEN. Texte complet copié dans
  `vendor/LICENCE-wllama.txt`.
- **Fichiers copiés dans `vendor/`** :
  - `vendor/esm/index.js` — bundle ES module du paquet (entrée `module` du paquet).
  - `vendor/esm/wasm/wllama.wasm` — binaire WebAssembly principal (build moderne :
    JSPI + relaxed SIMD, bascule automatique simple/multi-thread).
- **Aucune modification** n'a été apportée aux fichiers du paquet.

## wllama-compat (repli Safari / anciens navigateurs)

- **Paquet** : `@wllama/wllama-compat`, **version 4.0.0**
- **Source** : registre npm officiel — https://www.npmjs.com/package/@wllama/wllama-compat
  (tarball `wllama-wllama-compat-4.0.0.tgz`, récupéré le 25 novembre 2026)
- **Rôle** : build WebAssembly de compatibilité (Asyncify au lieu de JSPI, sans relaxed
  SIMD) pour les navigateurs qui en ont besoin — notamment Safari, donc iOS d'avant 26
  comme iOS 26+. Par défaut, wllama irait chercher ce fichier sur un CDN ; ici il est
  hébergé localement et déclaré par `setCompat(...)`, pour que le harnais n'ait **aucune
  dépendance externe** autre que le fichier du modèle.
- **Licence** : même projet, même licence MIT (voir `vendor/LICENCE-wllama.txt`).
- **Fichiers copiés dans `vendor/`** :
  - `vendor/compat/wasm/wllama.wasm` — binaire WebAssembly de compatibilité.
  - `vendor/compat/wasm/wllama.js` — fichier compagnon livré par le paquet (le code du
    worker est embarqué dans le wasm en v4 ; le fichier est conservé tel quel).

## Transformers.js + ONNX Runtime Web (moteur d'embeddings de la recherche)

- **Paquet** : `@huggingface/transformers`, **version 4.3.2** — la même bibliothèque
  que la phase 2 a utilisée sous Node pour construire l'index.
- **Source** : registre npm officiel (installé dans `../espace-vectoriel/node_modules`
  pour la phase 2 ; le build navigateur en est copié ici).
- **Licence** : Apache 2.0 — texte copié dans `vendor/transformers/LICENCE-transformers.txt`.
- **Fichier copié** : `vendor/transformers/transformers.web.min.js` (456 110 octets) —
  build navigateur autonome du paquet.
- **Runtime WebAssembly** : `onnxruntime-web` **1.31.0-dev.20260914-8d85527a0**
  (dépendance du paquet ci-dessus), licence **MIT** (déclarée au `package.json` du
  paquet ; celui-ci ne livre pas de fichier de licence séparé). Fichiers copiés dans
  `vendor/transformers/ort/` : `ort-wasm-simd-threaded.wasm` (14 264 838 octets)
  et son compagnon `.mjs` (24 381 octets) — variante « simd-threaded » simple :
  la variante « asyncify » initialement copiée (26 861 777 octets) dépassait la
  limite de 25 Mo par fichier de l'hébergeur d'épreuve et a été retirée. La page
  force `env.backends.onnx.wasm.wasmPaths` vers ce dossier local : **sans cette
  ligne, la bibliothèque chargerait le runtime depuis le CDN jsDelivr** (défaut
  constaté dans son code).
- **Point d'entrée ESM WebGPU** : `vendor/transformers/ort/ort.webgpu.min.mjs`
  (66 543 octets), copié du même paquet `onnxruntime-web` (`dist/ort.webgpu.min.mjs`).
  Le bundle de Transformers.js importe le spécifieur nu `onnxruntime-web/webgpu`
  en import statique : la **carte d'imports** (import map) déclarée dans l'en-tête
  d'`index.html` le résout vers ce fichier vendoré (correction du 25 novembre 2026,
  voir `RAPPORT-INTEGRATION.md` section 8).

## ONNX Runtime Common (dépendance du moteur d'embeddings)

- **Paquet** : `onnxruntime-common`, **version 1.31.0-dev.20260911-2a43ec07e**
  — la version qu'`onnxruntime-web` 1.31.0-dev déclare comme sa dépendance
  (copie imbriquée dans `../espace-vectoriel/node_modules/onnxruntime-web/node_modules/`).
- **Licence** : MIT (déclarée au `package.json` du paquet ; pas de fichier de
  licence séparé).
- **Fichiers copiés** : l'arbre complet `dist/esm/` du paquet vers
  `vendor/transformers/ort-common/esm/` (85 fichiers, 222 085 octets, aucune
  modification). Le bundle de Transformers.js en importe `{ Tensor }` par le
  spécifieur nu `onnxruntime-common` : la carte d'imports d'`index.html` le
  résout vers `vendor/transformers/ort-common/esm/index.js`.
- **Rôle** : produire, dans la page, le vecteur de la question de l'utilisateur avec
  le même modèle d'embeddings que l'index de la phase 2 (voir `recherche.js`).
  Chargé par **import dynamique** : si ce chargement échoue, la recherche bascule
  en mode lexical seul et la page le dit — le reste du harnais n'est pas touché.

## Modèles (NON hébergés ici — chargés à l'épreuve depuis leur dépôt)

- **Qwen2.5-0.5B-Instruct (GGUF, Q4_K_M)** — dépôt officiel de l'éditeur Qwen sur
  Hugging Face : `Qwen/Qwen2.5-0.5B-Instruct-GGUF`, fichier
  `qwen2.5-0.5b-instruct-q4_k_m.gguf` — 491 400 032 octets (≈ 0,49 Go), vérifié par
  l'API Hugging Face le 25 novembre 2026. Licence du modèle : voir la carte du dépôt
  (licence Qwen / Apache 2.0 selon la taille — à revérifier avant tout usage public).
- **SmolLM3-3B (GGUF, Q4_K_M)** — modèle de Hugging Face (HuggingFaceTB) ; l'éditeur ne
  publie pas de dépôt GGUF : le GGUF retenu est celui de `ggml-org/SmolLM3-3B-GGUF`
  (organisation de llama.cpp), fichier `SmolLM3-Q4_K_M.gguf` — 1 915 305 312 octets
  (≈ 1,92 Go), vérifié par l'API Hugging Face le 25 novembre 2026. Licence du modèle :
  Apache 2.0 (voir la carte du modèle de l'éditeur).
- **Modèle d'embeddings de la recherche** — `Xenova/paraphrase-multilingual-MiniLM-L12-v2`
  (poids ONNX du modèle sentence-transformers du même nom ; le modèle d'origine déclare
  Apache 2.0, le dépôt Xenova ne déclare pas de licence dans ses métadonnées — voir
  `../espace-vectoriel/RAPPORT.md`). Chargé en version **quantifiée (q8)** à la première
  question : `onnx/model_quantized.onnx` (118 308 126 octets) + `tokenizer.json`
  (17 082 913 octets) et fichiers compagnons, depuis le dépôt Hugging Face — tailles
  vérifiées par l'API Hugging Face le 25 novembre 2026. C'est le même modèle, en
  précision réduite, que celui qui a vectorisé les segments de l'index (fp32, phase 2) ;
  la dérive induite est mesurée dans `RAPPORT-INTEGRATION.md`.

## Code du harnais

`index.html` et `serve.py` : code d'épreuve interne du chantier, écrit pour ce prototype.
La chaîne SHA-256 utilise WebCrypto (`crypto.subtle`) et le stockage utilise IndexedDB,
tous deux natifs au navigateur. La recherche hybride a son propre code du chantier :
`recherche.js` (cœur de calcul, port fidèle de `../espace-vectoriel/recherche-hybride.mjs`),
`recherche-donnees.json` (données construites par `construit-bundle.mjs` depuis les
livrables de la phase 2 et le paquet du site) — voir `RAPPORT-INTEGRATION.md`.
