# PWA-FACTURE-LN-IA · Atelier 0.3

Démonstrateur pédagogique : réception PDF/images, préparation manuelle, extraction dans le navigateur et contrôle V1/V2. Documents fictifs uniquement pour les exemples publics. Aucun envoi ni écriture comptable.

## Application publiée

**https://elhisse-clprepas.github.io/pwa-facture-ln-ia/**

GitHub Pages sert le build Vite en HTTPS. Le bouton « Installer » propose l’installation lorsque le navigateur le permet ; sinon, utiliser son menu d’installation ou d’ajout à l’écran d’accueil. Ouvrir le site une première fois en ligne. Les ressources PDF/OCR sont mises en cache à mesure de leur utilisation ; hors connexion, seules les ressources déjà chargées sont disponibles.

## Parcours en cinq étapes

Une seule étape est visible : 1 Réception, 2 Préparation, 3 Contrôle V1/V2, 4 Spécimen, 5 Dossier et exports. Menu numéroté, Précédent/Suivant et historique du navigateur conservent les champs pendant la navigation. Les commandes restent visibles ; le contenu long défile uniquement dans l’étape active. Le changement d’étape ne valide ni ne supprime une V1.

## Développement Vite

Node 24 utilisé. Installer une fois les dépendances avec `npm ci`, puis lancer `npm run dev` ou `lancer-vite.cmd`. Ouvrir **http://127.0.0.1:5173/**. Vite fournit le rechargement à chaud et la compilation optimisée ; PDF/OCR restent locaux au navigateur. Pour prévisualiser le paquet : `npm run build`, puis `npm run preview` et **http://127.0.0.1:4173/**. Le service worker est désactivé dans le serveur de développement Vite pour éviter un cache de développement périmé.

## Démarrage local alternatif

Double-cliquez `lancer-windows.cmd` (Python 3), puis ouvrez **http://127.0.0.1:8792/** dans Chrome ou Edge. Le serveur sert les fichiers ; l’interface n’utilise plus l’API Python pour l’OCR. Tesseract installé sur Windows n’est pas nécessaire : le moteur navigateur et le modèle eng sont inclus dans `web/vendor`.

Le premier chargement OCR est plus lent. Le moteur est testé sur un PDF scanné fictif propre. L’exactitude varie avec les pièces ; chaque valeur doit être relue. Une transcription F-103 explicitement fournie et la saisie manuelle restent disponibles. Le modèle actuel ne constitue pas une prise en charge de l’arabe.

## Atelier

1. Ouvrir « Les dix documents fictifs », télécharger les cas et importer les fichiers dans le dossier de réception.
2. Sélectionner une pièce et une page. Ajuster rotation/redressement et marges, voir l’aperçu puis valider la préparation. L’original est préservé.
3. Extraire vers le formulaire. Relire, conserver V1, corriger V2 et motiver la décision. F-103 : TTC lu 610, recalcul 600 ; échéance à vérifier.
4. Exporter le **dossier complet ZIP**. Le JSON/CSV du registre seul n’inclut pas les fichiers. Tester la reprise du ZIP dans un atelier vide.

Le guide illustré est accessible dans la PWA : `web/guide.html`. Sa version PDF est dans `output/pdf/Guide-PWA-FACTURE-LN-IA.pdf`. Le module spécimen reste séparé : 1 000 HT + 200 TVA = 1 200 MAD, sans addition aux reçus comme indicateur financier.

## Conservation et limites

Les documents originaux et préparations sont conservés dans IndexedDB de ce profil et de cette origine ; le registre historique utilise localStorage. Les documents des participants ne sont jamais ajoutés aux fichiers du site. Effacement des données navigateur, changement de profil ou d’origine peut rendre le dossier inaccessible : exporter le ZIP avant. Une V1 de formulaire non validée reste temporaire ; son export ne réactive pas automatiquement le formulaire à la restauration.

Un stockage de registre endommagé ne doit pas être écrasé : les écritures sont bloquées et le JSON propose `unreadableStorage` pour récupération manuelle. En cas de quota, exporter sans recharger. Restaurer uniquement dans un atelier vide ; contrôle des empreintes, du schéma et des liens. Il n’y a pas de fusion de dossiers.

Limites provisoires : 10 fichiers par dossier, 10 Mio par fichier, 12 pages PDF, 12 mégapixels par image. PDF protégés ou corrompus refusés. OCR page par page, préparation manuelle ; pas de redressement de perspective automatique. Séparer les PDF regroupant plusieurs factures avant import. Devise MAD ; les devises étrangères courantes détectées bloquent la validation, sans conversion. Pas de connexion à une messagerie, surveillance de dossier ni capture caméra intégrée.

Les ressources d’interface sont mises en cache ; PDF/OCR sont conservés à mesure de leur chargement. Le fonctionnement hors connexion complet exige que les ressources nécessaires soient présentes et reste à vérifier sur le poste. Ne pas confondre absence d’Internet et absence du serveur local. L’hébergement HTTPS rend le site accessible au téléphone ; la publication GitHub Pages utilise le paquet compilé.

## Développement et vérification

Node 24 utilisé. Après récupération du dépôt :

```powershell
npm ci
npm run vendor
npm test
npm run test:browser
npm run build
npm run test:build
```

`test:browser` utilise Chrome installé à son emplacement Windows usuel et Python pour un serveur statique temporaire. Il teste du véritable OCR navigateur, les PDF, les dix exemples, la préparation, l’export/reprise et les requêtes réseau. Les tests de logique existants restent distincts. `scripts/examples.py` requiert Pillow et reportlab ; les exemples déjà livrés sont utilisables sans les régénérer.

Le build Vite produit le dossier `dist/vite/` et `dist/PWA-FACTURE-LN-IA-site.zip`, issu des sources `web/`. Voir `DEPLOIEMENT.md`, `ARCHITECTURE.md` et `RECETTE.md`. Les versions et licences des ressources sont dans `web/vendor/VERSIONS.txt`.

Le workflow `.github/workflows/pages.yml` teste, compile et publie les changements de l’application sur `main`. Les commits de documentation seuls ne déclenchent pas de déploiement ; un lancement manuel reste possible dans Actions. Le répertoire publié est `dist/vite/`, jamais le dépôt complet.
