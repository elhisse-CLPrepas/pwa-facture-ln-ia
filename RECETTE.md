# Recette du MVP 0.1 · 8 décembre 2026

## Contrôles exécutés
| Vérification | Résultat observé | Portée |
|---|---|---|
| Démarrage Python, page, manifeste et script de cache | Réponse HTTP 200 | Boucle locale de test |
| OCR Tesseract du fichier PNG F-103 via l’API locale | F-103, HT 500,00, TVA 100,00, TTC 610,00 détectés | Moteur et langue eng disponibles. Le repère L03 a été mal lu dans le texte brut : référence à vérifier sur l’image. |
| Image à signature invalide, origine non autorisée | Refus 415 / 403 | Contrôles HTTP ciblés, pas un audit de sécurité |
| Démarrage sans Tesseract | Message de repli, HTTP 503 pour l’OCR | Test du serveur sans moteur |
| Montants et préremplissage | Écart 10,00 ; échéance laissée vide ; TTC spécimen 1 200,00 | Tests de logique Node |
| Parcours V1/V2, refus doublons, aperçu d’impression, JSON et CSV | V1 à 610,00 intacte, V2 à 600,00 ; un seul spécimen à 1 200,00 ; contenu des exports contrôlé | Événements d’interface simulés sous Node, **pas de test navigateur réel** |

Rejouer la logique avec `node tests/core.mjs` et `node tests/workflow.mjs` (Node 24 utilisé). Pendant que le serveur tourne dans un autre terminal, `py -3 tests/ocr_http.py` teste l’OCR réel ; ajoutez `--sans-moteur` lorsque Tesseract n’est pas installé. Les connexions testées sont uniquement locales.

## Répétition sur le poste de formation (avant projection)
- [ ] Ouvrir l’application dans Chrome/Edge Windows. Afficher F-103 et lancer l’OCR ; si indisponible, prendre la transcription.
- [ ] Suivre les quatre étapes du README avec le même profil. Recharger et vérifier la persistance des deux enregistrements validés.
- [ ] Ouvrir le PDF imprimé du spécimen et vérifier le marquage « SPÉCIMEN • NON VALABLE » ; vérifier également la synthèse.
- [ ] Exporter et rouvrir le CSV/JSON côté formateur. Retrouver la référence source et les deux versions.
- [ ] Si l’installation est nécessaire, essayer le menu de Chrome/Edge ; après un premier chargement complet, vérifier séparément l’ouverture de l’interface sans réseau et le comportement lorsque le serveur local est arrêté. L’OCR ne doit jamais être annoncé disponible sans son moteur et son serveur.
- [ ] Noter poste, navigateur, résultat observé et prochaine action. Un contrôle non exécuté reste « non testé ».

Aucun essai sur pièce réelle, sur le poste du cabinet, d’installation Chrome/Edge ni d’impression physique n’est revendiqué.

## Nouvelle exécution sur ce poste · 8 décembre 2026

Environnement : Windows, Node 24.12.0, Python 3.14.5. Les résultats historiques ci-dessus ne constituent pas une nouvelle validation OCR sur ce poste.

| Commande / contrôle | Résultat observé |
|---|---|
| `node tests/core.mjs` | Réussi : montants, CSV, préremplissage, dates impossibles et années bissextiles, rejet d'une structure sauvegardée invalide. |
| `node tests/workflow.mjs` | Réussi : parcours V1/V2, V1 protégée contre scan/transcription/OCR, abandon refusé puis accepté, doublons, exports, impression simulée. |
| Même script, rechargement du module | Réussi : reçus 600 MAD et spécimens 1 200 MAD restaurés séparément. |
| Même script, stockage corrompu | Réussi : démarrage, stockage d'origine préservé, copie brute dans le JSON de récupération. |
| Même script, quota de stockage | Réussi : avertissement, données de session exportables, sauvegarde précédente préservée. |
| `node tests/sw.mjs` | Réussi : cache actualisé, repli hors connexion, absence de cache signalée par HTTP 503, réponse 404 non sauvegardée, quota toléré, API exclues. Simulation Node du service worker. |
| `python tests/ocr_http.py --sans-moteur` avec serveur local temporaire | Réussi : page, manifeste, service worker, refus signature invalide et origine externe, OCR HTTP 503. Serveur arrêté après test. |
| `git diff --check` | Réussi avant remise. |

Tesseract non détecté : OCR réel non testé pendant cette exécution. Installation PWA, comportement Chrome/Edge réel, impression PDF et physique, isolement de deux profils/origines : non testés. Conserver la liste de répétition manuelle ci-dessus avant projection.

Lots Git : état initial ; validation du stockage et des dates ; protection V1 ; cache hors connexion ; documentation de remise. Aucun push ni publication.

## Atelier 0.2 : nouvelle architecture statique

Exécution du 8 décembre 2026. Les limites historiques sur l’OCR Python décrivent l’ancienne version. L’interface 0.2 utilise PDF.js 6.5.438, Tesseract.js 7.0.0 et son modèle eng distribué localement. Node 24.12.0, Python 3.14.5, Chrome headless 158.0.8127.108.

| Vérification | Résultat et portée |
|---|---|
| `npm test` | Réussi : montants/dates/CSV, V1/V2 et stockage simulés, service worker simulé. |
| `node tests/browser.mjs` | Réussi dans Chrome réel sans fenêtre : import PDF textuel, extraction des champs, contrôle et persistance au rechargement. |
| OCR d’un PDF scanné | Réellement exécuté dans le navigateur : F-102, HT 500, TVA 100 et TTC 600 ; aucune installation Tesseract Windows nécessaire. |
| Fichier doublon / invalide | Refus explicites par empreinte/signature. |
| PDF de deux pages | Navigation page 2, rotation 90 degrés et recadrage 2 %, préparation conservée séparément de l’original. |
| Export/reprise ZIP | Trois originaux, préparation et registre restaurés dans un contexte navigateur vierge ; total reçu 600 MAD conservé. |
| Chemins de publication | Import PDF et rendu validés à la racine et sous `/web/` sur serveur local. HTTPS public reste non testé. |
| Import des dix fichiers | Réussi : huit pièces distinctes reçues, doublon et invalide refusés. |
| ZIP altéré | Empreinte incorrecte refusée avant ajout de documents ou remplacement du registre. |
| Affichage mobile simulé | Largeur 390 px sans débordement horizontal ; ne remplace pas un essai S25 physique. |
| Observation réseau du parcours | Aucune requête externe ni appel `/api/` ; ressources du site sur la même origine. Ce constat couvre le parcours automatisé, pas un audit général. |
| Guide | PDF de cinq pages rendu et inspecté ; captures issues de l’interface réelle. |

Les dix fichiers synthétiques et les résultats attendus figurent dans `web/exemples/attendus.json`. Le doublon et le fichier invalide doivent être refusés : huit pièces distinctes recevables, pas dix factures à valider. Le modèle de facture à faible contraste n’a pas de promesse de reconnaissance exacte.

Restent non testés : appareil S25 physique, capture intégrée (non implémentée), installation PWA, réseau réel HTTPS GitHub Pages/cPanel, fonctionnement hors connexion complet et impression physique. La séparation de plusieurs factures présentes dans un PDF se fait avant import dans cette version.

## Identité visuelle · 8 décembre 2026

Logo LN-IA et portrait fournis intégrés à l’en-tête, fichiers originaux conservés dans assets/ et copies publiables dans web/assets/. Chargement des deux images et absence de débordement contrôlés dans Chrome aux largeurs 1280 et 390 px ; captures inspectées. Service worker mis à jour pour conserver ces ressources en cache. Paquet statique régénéré. Aucun test sur téléphone physique ni publication.

## Version 0.3 — Vite et parcours cinq étapes

Navigation : Réception, Préparation, Contrôle V1/V2, Spécimen, Dossier et exports. Une seule étape affichée ; menu et commandes de navigation restent accessibles. Les champs ne sont pas recréés au changement d’étape. Seul le contenu de l’étape active défile si nécessaire.

- `npm test` : logique existante et service worker réussis.
- `node tests/browser.mjs` : parcours source réussi, PDF textuel et OCR réel, contrôle, rechargement, dix fichiers, refus des anomalies, préparation et reprise ZIP.
- `npm run test:build` : même parcours sur le paquet Vite ; chargement à la racine et sous `/web/`, aucune requête API/externe observée sur le parcours suivi.
- Navigation 1 à 5, un seul panneau visible, Précédent/Suivant et retour historique vérifiés dans Chrome.
- Serveur Vite dev 5173 testé : chargement, transcription F-103 et conservation du TTC après aller-retour entre étapes.
- Captures ordinateur 1440 px et mobile simulé 390 px inspectées. Le panneau peut défiler, la navigation reste visible. Aucun essai physique S25 ni déploiement HTTPS revendiqué.

Vite 8.4.2 est figé dans le lockfile ; compilation optimisée avec base relative, ressources PDF/OCR distribuées localement, manifeste conservé à la racine et précache construit sur les noms des assets compilés. Aucun push ni publication.

## Publication GitHub Pages et contrôle public · 8 décembre 2026

URL : https://elhisse-clprepas.github.io/pwa-facture-ln-ia/
Workflow correctif : https://github.com/elhisse-CLPrepas/pwa-facture-ln-ia/actions/runs/48115504179 — build et deploy réussis.
Version applicative publiée : commit `55522b2`.

Contrôle `node tests/live.mjs`, Chrome 158.0.8127.108 avec profil normal dédié :

- Navigation des cinq étapes, une seule visible ; Précédent/Suivant et retour historique réussis.
- Import d’un PDF scanné fictif F-102, OCR navigateur réel, contrôle V1/V2 à 600 MAD et export ZIP réussis sur l’URL publique.
- Manifeste valide, service worker actif ; aucune erreur d’installabilité rapportée par Chrome. Bouton d’installation avec repli sur le menu navigateur.
- Après première lecture en ligne, coupure réseau simulée, rechargement depuis une URL avec fragment d’étape et nouvelle lecture OCR F-102 réussis. Les ressources non encore chargées ne sont pas promises disponibles hors connexion.
- Aucune erreur JavaScript, réponse HTTP en erreur ou requête vers une autre origine observée sur ce parcours.
- Largeur mobile simulée 390 px : pas de débordement horizontal et commandes visibles. Captures inspectées.

Le premier contrôle avait révélé un échec de reprise hors connexion depuis un fragment d’URL ; corrigé dans le service worker puis redéployé et retesté. L’essai initial d’installabilité en session privée a été remplacé par un essai avec profil normal.

L’installation physique sur PC/S25 et les gestes du téléphone ne sont pas exécutés par ce test. L’installation reste une action du participant. Les données du dossier restent dans le profil du navigateur de l’URL publiée ; un ancien dossier localhost ne migre pas automatiquement : exporter/restaurer le ZIP.
