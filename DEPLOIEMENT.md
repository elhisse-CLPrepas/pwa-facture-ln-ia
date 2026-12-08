# Préparer la publication de l’atelier

## Paquet commun

Exécuter `npm ci`, `npm run vendor`, `npm test`, `npm run test:browser`, puis `npm run build`. Le build Vite est dans `dist/vite/`. Exécuter aussi `npm run test:build` sur le paquet compilé. Le ZIP `dist/PWA-FACTURE-LN-IA-site.zip` contient uniquement les fichiers de `web/`, à placer à la racine de l’URL choisie. Ne pas publier le dossier de travail complet, les exports de session ou les pièces des participants. Le serveur Python n’est pas inclus.

Le site traite PDF et OCR dans le navigateur ; aucun backend n’est requis. Dépendances, workers, WASM, polices et modèle eng sont distribués depuis la même origine. Vérifier après hébergement les types MIME : `.mjs` et `.js` JavaScript, `.wasm` application/wasm, manifeste JSON. Les chemins relatifs doivent fonctionner à la racine et sous un sous-chemin.

## GitHub Pages

Cible à préciser : compte, dépôt et URL. Prévoir un dépôt/une branche de publication contenant le contenu du paquet, ou un workflow manuel de déploiement à définir après choix de la cible. Le fichier `.nojekyll` est inclus. Le service n’exécute pas Python. Ne pas publier à la racine du dépôt de développement par erreur : l’index du site doit être celui du paquet statique.

Aucun workflow de publication n’est installé ni déclenché par cette remise. Le choix de la source Pages et le premier push restent à réaliser sur instruction explicite.

## cPanel

Cible à préciser : domaine/sous-domaine, répertoire et accès. Créer un emplacement indépendant des applications métier. Déposer/décompresser le paquet dans le document root choisi, avec certificat HTTPS valide. Le fichier `.htaccess` fournit les types MIME pour Apache ; si l’hébergeur refuse une directive, adapter la configuration avec son support. Ne pas activer l’affichage des dossiers ni installer le serveur pédagogique Python comme service public.

Aucune application Python cPanel n’est nécessaire pour le mode livré. Un OCR serveur serait une architecture supplémentaire distincte.

## Checklist avant ouverture aux participants

- Destination exacte et périmètre public confirmés.
- Aucun document privé, clé, export de session ou journal dans le paquet.
- HTTPS ; index, manifeste, icônes, worker PDF, modèle et moteur OCR chargés sans erreur.
- Réception PDF textuel, OCR d’une page scannée et reprise ZIP testés sur l’URL finale.
- Vérification réseau : aucune pièce ni donnée extraite envoyée à un service.
- Test physique S25 et test installation/hors connexion relevés dans RECETTE.md.
- Copie du paquet précédent et procédure de retour arrière : remettre l’ancienne version, rouvrir les onglets et contrôler la mise à jour du service worker. Un retour de fichiers n’annule pas les migrations de données navigateur : exporter les dossiers avant changement.

Références : https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site et https://docs.cpanel.net/cpanel/software/application-manager/

Le manifeste reste à la racine du site ; les chemins relatifs fonctionnent sous un chemin de projet. Le service worker du paquet est généré avec les noms des fichiers Vite portant une empreinte. Ne pas copier le service worker source par-dessus celui du build.
