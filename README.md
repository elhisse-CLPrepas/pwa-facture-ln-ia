# PWA-FACTURE-LN-IA · MVP 0.1
**Laboratoire Numérique IA • Formation OPTIMA Conseil Plus · 9 décembre 2026**

Prototype à ouvrir dans VS Code/Codex. Il travaille uniquement avec des données fictives. Il ne produit ni facture réelle, ni déclaration, ni bilan comptable.

## Démarrage sur Windows
1. Décompressez le ZIP. Ouvrez le dossier `PWA-FACTURE-LN-IA` dans VS Code.
2. Double-cliquez sur `lancer-windows.cmd` (Python 3 requis) ou lancez `py -3 serveur.py` dans le terminal.
3. Gardez la fenêtre ouverte. Dans Chrome ou Edge, ouvrez **http://127.0.0.1:8792/**. Ne lancez pas index.html par double-clic ; gardez la même adresse et le même profil de navigateur entre deux visites.
4. Pour faire évoluer le projet, donnez à Codex `PROMPT-MAITRE-PWA-FACTURE-LN-IA.md` et commencez par le résultat attendu dans `RECETTE.md`.

**OCR réel :** Tesseract doit être installé sur le poste, avec le modèle de langue `eng` pour l’exemple livré. Depuis un terminal, `tesseract --list-langs` indique les langues installées si l’exécutable est sur le PATH. L’application recherche aussi l’emplacement Windows usuel. Pour un autre emplacement, renseignez `TESSERACT_CMD` (chemin de l’exécutable) avant lancement ; pour un autre modèle déjà installé, renseignez `TESSERACT_LANG`. Aucune connexion à un service OCR ou IA. [Documentation Tesseract](https://tesseract-ocr.github.io/tessdoc/Installation.html).

**Sans Tesseract :** lancez quand même l’atelier. Le bouton « Transcription F-103 (sans OCR) » charge des valeurs de démonstration identifiées comme telles ; il ne prétend pas lire le scan. La saisie manuelle fonctionne également.

## Déroulé de formation · 12 à 15 minutes
- **Lire (3 min).** Chargez le scan F-103, cliquez « Lire le scan (OCR) » ou utilisez la transcription. Relisez la pièce : HT 500,00 ; TVA 100,00 ; TTC lu 610,00 ; échéance vide.
- **Contrôler (4 min).** Cliquez « Conserver la V1 ». Saisissez TTC 600,00 ; référencez « F-103, bloc des totaux et ligne L03 » ; expliquez l’écart de 10 MAD et l’échéance à vérifier. Validez la V2 pédagogique.
- **Émettre (3 min).** Créez un document distinct, EX-01, « Client Démo », une désignation, une date, HT 1 000,00 et TVA 200,00. Cochez la revue humaine. Le spécimen de 1 200,00 MAD s’imprime ou s’enregistre en PDF depuis le registre.
- **Remettre (3 min).** Exportez le JSON et le CSV du registre. Imprimez la synthèse si nécessaire. Côté formateur, rouvrez le JSON et retrouvez la V1 à 610, la V2 à 600, la source, le motif et la réserve. Le reçu 600 et le spécimen 1 200 restent distincts. Ne les additionnez pas en indicateur financier.

## Ce qui circule et ce qui reste local
Le navigateur remet l’image au serveur **sur la même machine** ; le fichier temporaire est supprimé à la fin de la requête. L’image n’est pas conservée dans l’application ni incluse dans l’export. La trace OCR ou manuelle et la revue sont enregistrées localement dans le profil du navigateur. Les brouillons non validés ne persistent pas au rechargement ; le JSON peut inclure une V1 encore en cours. Pas de réimport ni de compte. Un export n’est donc pas une restauration. Ne changez pas d’adresse, de port ni de profil en cours de séance.

L’interface est dotée d’un manifeste et d’un service worker. Même après mise en cache, l’OCR exige que le serveur et Tesseract tournent. L’installation via le menu du navigateur et la reprise hors connexion doivent être vérifiées sur le poste utilisé. Internet n’est pas requis pour le fonctionnement local si Python et, pour l’OCR, Tesseract sont déjà présents.

## Périmètre et limites
PNG/JPEG mono-page uniquement ; reconnaissance vérifiée sur un scan fictif propre, pas sur les factures du cabinet. Le préremplissage cherche quelques libellés simples ; tout champ non détecté reste vide. Aucun PDF scanné, chatbot, API cloud, calcul réglementaire de la TVA, paiement, rapprochement bancaire ou préparation fiscale. Le rapport est une synthèse d’atelier, pas un bilan comptable. Ne publiez ni le serveur ni les pièces. Exercez-vous sur un nouveau profil de navigateur si vous voulez repartir de zéro sans effacer des remises.

## Corrections et versionnement local · 8 décembre 2026

Le dossier est versionné avec Git localement. Aucun dépôt distant n'est configuré.
Les contrôles automatiques se rejouent avec :

```powershell
node tests/core.mjs
node tests/workflow.mjs
node tests/sw.mjs
```

Une V1 conservée bloque un nouveau scan et une nouvelle extraction. Validez la V2, ou utilisez « Abandonner le contrôle en cours » et confirmez l'abandon. Exportez auparavant le JSON si vous souhaitez conserver cette V1 ; elle reste provisoire et ne survit pas au rechargement.

Les dates impossibles détectées par le préremplissage restent vides, à vérifier. La validation exige une date de facture ou de spécimen valide.

Si le stockage est endommagé, l'interface démarre avec un dossier de travail vide et suspend les écritures pour préserver les données d'origine. L'export JSON contient alors `unreadableStorage`, une copie brute à examiner manuellement. Ce mécanisme ne restaure pas automatiquement le dossier. Utilisez un nouveau profil pour poursuivre après export. En cas d'échec de sauvegarde, exportez également les enregistrements de la session avant de recharger.

Le cache statique est actualisé après chaque réponse réseau réussie. Il sert de repli lorsque le serveur est inaccessible ; les requêtes OCR et de statut restent hors cache. Le fonctionnement dans un navigateur installé doit encore être contrôlé sur le poste de formation.

Le ZIP de remise se trouve dans `dist/` ; il est produit depuis les fichiers commités par `git archive` et exclut l'historique Git et les exports de session.
