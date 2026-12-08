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
