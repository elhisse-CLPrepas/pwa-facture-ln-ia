# Prompt maître — PWA-FACTURE-LN-IA

Version du 8 décembre 2026 · Atelier pédagogique · Cibles : GitHub Pages ou cPanel HTTPS.

## 1. Mission et périmètre

Faire évoluer le prototype pour simuler le circuit numérique de réception d'une facture :

**Courrier papier → scan au smartphone S25 → PDF ou image**
**Courriel / messagerie → récupération manuelle du fichier joint**
**Puis : dépôt → classement → normalisation → extraction → contrôle humain V1/V2 → export pédagogique.**

Le smartphone peut servir à préparer le PDF dans l'outil choisi par le participant ; ne pas imposer une application particulière ni prétendre avoir testé une fonction du S25 sans essai. L'import de fichiers déjà créés constitue le parcours de base. Une capture depuis la PWA est facultative et exige un test sur téléphone.

Le but est de démontrer une méthode de travail dans une architecture isolée de la production. Aucune connexion aux logiciels comptables, aux dossiers du cabinet ou aux messageries professionnelles. Aucune écriture comptable, émission réelle, transmission de facture, paiement ou production fiscale. « L’IA propose. L’humain contrôle. LN-IA valide. » Ne pas présenter un simple OCR comme une analyse par IA générative.

Utiliser dix documents entièrement fictifs pour le jeu public. D'anciennes factures peuvent inspirer leur structure ; leurs copies ne sont utilisables dans l'atelier privé qu'après anonymisation vérifiée : noms, adresses, identifiants, coordonnées bancaires, signatures, codes QR/barres, métadonnées, calques texte et pièces jointes. Une anonymisation visuelle seule ne suffit pas. Aucun original identifiable dans Git, le site public ou le ZIP. Préférer une recréation fictive en cas de doute.

## 2. Méthode d'intervention

Lire README.md, RECETTE.md, le code, les tests et les consignes du dépôt. Relever l'état Git sans écraser les modifications d'autrui. Présenter l'existant et les écarts avant les changements. Conserver les corrections acquises : dates valides, protection V1, récupération du stockage endommagé, cache actualisé, montants en centimes et neutralisation des formules CSV.

Procéder par lots réversibles, tester chaque lot et le commiter localement. Ne pas confondre exigences ci-dessous et fonctions déjà disponibles. Le prototype actuel traite une image PNG/JPEG à la fois et son OCR utilise Python/Tesseract local ; PDF, dossiers et OCR navigateur restent à implémenter.

Préparer les fichiers et instructions de déploiement pour les deux cibles. Cette consigne autorise la préparation ; elle ne demande pas de publier immédiatement. Sans instruction explicite ultérieure : aucun push, activation de publication, modification de DNS, achat ni utilisation d'API externe. La date d'atelier ne justifie pas de déclarer une fonctionnalité non testée opérationnelle.

## 3. Architecture de publication et isolation

### Socle commun : application statique, documents traités dans le navigateur

L'interface doit fonctionner en HTTPS sur GitHub Pages et sur un hébergement statique cPanel, y compris sous un sous-chemin. GitHub Pages n'exécute pas Python : ne pas y appeler `/api/ocr` ni `/api/status`, ne pas publier serveur.py en supposant qu'il sera exécuté, et ne pas appeler le localhost du visiteur depuis le site public.

Prévoir un lecteur/rendu PDF dans le navigateur, une extraction du texte pour les PDF textuels et un OCR navigateur pour les pages scannées (par exemple PDF.js et Tesseract.js, à évaluer et tester). Distribuer localement les dépendances, workers, WASM et modèles linguistiques nécessaires, avec versions et licences documentées ; pas de dépendance implicite à un CDN. Aucun fichier importé ni texte extrait transmis à un tiers. Vérifier ce point par observation réseau. Si le moteur n'est pas prêt ou échoue, afficher un état exact et proposer la saisie manuelle ou une transcription explicitement fournie.

Conserver Python/Tesseract comme mode local facultatif distinct. Une application serveur cPanel est une option séparée : sa disponibilité dépend de l'hébergeur, des runtimes et du moteur OCR installables. Ne pas exposer le serveur pédagogique Python actuel sur Internet. Avant tout OCR serveur, définir et tester l'API HTTPS, les restrictions d'accès, limites de ressources, stockage temporaire privé, suppression et erreurs ; expliquer tout transfert au participant. Cette option n'est pas nécessaire au parcours statique.

Publier seulement l'application et les exemples entièrement fictifs. Les documents des participants restent dans leur navigateur et dans leurs téléchargements locaux. IndexedDB versionné pour le dossier d'atelier, avec export et réimport explicites à tester ; distinguer stockage du navigateur, sauvegarde exportée et hébergement du site. L'isolation dans un navigateur n'est pas une garantie absolue : documenter l'utilisation de profils distincts et les limites de persistance. Aucun secret côté client.

Service worker limité à l'application et aux ressources techniques prévues ; jamais aux documents importés ni aux résultats OCR des participants. Tester mise à jour, cache incomplet, hors connexion et moteur indisponible. Ne pas annoncer le mode hors connexion avant chargement et validation de toutes les ressources nécessaires.

## 4. Organisation du dossier et conservation

Organisation logique affichée dans la PWA, reproduite dans un export ZIP :

```text
ATELIER-FACTURES/
├── 01-RECEPTION/       # Copies d'entrée conservées sans modification
├── 02-NORMALISES/      # Documents préparés et indexés
├── 03-A-CONTROLER/     # Extraction V1, réserves et anomalies
├── 04-VALIDES-DEMO/    # Données V2 relues et décisions
└── 05-EXPORTS/         # Registre CSV, dossier JSON et synthèse
```

Un site web ne peut pas surveiller ou écrire arbitrairement dans un dossier du PC. Prévoir sélection multiple de fichiers et téléchargement ZIP ; l'accès à un dossier via une API navigateur reste facultatif, soumis à permission et compatibilité. Le classement suit les statuts sans perdre l'original ni rompre les liens de provenance.

Attribuer un identifiant interne stable, conserver le nom d'origine, l'empreinte du fichier, le canal déclaré (papier scanné, courriel, messagerie), l'heure d'import et les liens vers ses pages/dérivés. Aucune connexion réelle aux boîtes de réception. Nommage normalisé sans données personnelles, sans écrasement en cas de collision. Ne pas déduire des champs absents pour composer un nom.

## 5. Parcours fonctionnel

1. **Réception.** Import multiple PDF, PNG et JPEG ; aperçu par document/page. Vérifier extension, type déclaré, signature et ouverture effective. Définir des limites visibles de taille, pages, pixels et nombre de fichiers selon les tests mobiles. Refuser proprement les fichiers corrompus, chiffrés non pris en charge et trop volumineux. Éviter le chargement simultané de toutes les pages en mémoire.
2. **Normalisation documentaire.** Préserver l'original. Proposer orientation, rotation, recadrage et redressement avec aperçu avant/après et validation. Traiter les PDF multipages page par page ; proposer la séparation si plusieurs factures sont présentes. Ne pas promettre une correction automatique parfaite ni remplacer les chiffres par du contenu généré. L'OCR peut utiliser une image dérivée sans modifier le document d'entrée.
3. **Extraction structurée.** Distinguer PDF textuel, OCR, transcription fournie et saisie manuelle. Extraire référence, fournisseur fictif, date, échéance, devise, HT, TVA et TTC ; conserver texte brut, page et repère source quand disponibles. Champ absent/incertain = à vérifier. Aucun montant ou date inventé. Le lot de base utilise MAD ; signaler une autre devise sans conversion ni agrégation silencieuse.
4. **Contrôle V1/V2.** Conserver la proposition V1 intacte. Calcul en centimes entiers ; vérifier HT + TVA = TTC, dates et champs obligatoires. Signaler doublons de fichier et doublons référence/fournisseur ; distinguer alerte et décision humaine. Motif, source, réserve et horodatage pour V2. Une V1 conservée bloque le remplacement implicite ; abandon explicite, possibilité d'export préalable. L'échéance absente reste à vérifier. Aucun contrôle arithmétique ne vaut validation fiscale.
5. **Validation et export.** Séparer à contrôler, validé pour la démonstration et refusé avec motif. Totaux des pièces validées uniquement, séparés par devise et catégorie. Export JSON traçable, CSV neutralisé, synthèse imprimable et ZIP organisé. Le réimport ne constitue une restauration qu'après tests des documents, versions et liens ; gérer versions de schéma, conflits et stockage indisponible sans écraser les données existantes.
6. **Spécimen distinct.** Conserver le module pédagogique existant : nouveau client fictif, objet, HT/TVA et confirmation humaine ; identifiant DEMO unique et marquage « SPÉCIMEN • NON VALABLE » à l'écran et à l'impression. Ne pas transformer une facture reçue en facture émise. Séparer les totaux reçus et émis.

## 6. Jeu de dix documents et critères de recette

Créer un index des résultats attendus et des anomalies intentionnelles. Prévoir : PDF textuel propre ; scan PDF propre ; photo JPEG inclinée ; ombre ; faible contraste ; PDF multipage d'une seule facture ; échéance absente ; copie doublon d'une pièce précédente ; total incohérent F-103 ; fichier illisible ou volontairement invalide clairement identifié. Adapter les cas sans masquer les échecs OCR. Fournir une transcription de référence clairement distincte du texte réellement extrait.

- F-103 : HT 500,00 ; TVA 100,00 ; TTC lu 610,00 ; recalcul 600,00 ; échéance à vérifier. V1 à 610 conservée, V2 à 600 motivée.
- Spécimen distinct : HT 1 000,00 + TVA 200,00 = 1 200,00 MAD ; contrôle humain et refus des doubles créations. Synthèse : reçus 600 et émis 1 200 séparés.
- Importer les dix fichiers, retrouver chaque original, son statut, ses pages, sa V1 et sa V2 ; aucune perte silencieuse ni doublon validé involontairement.
- Tester dates impossibles, montants invalides, réserves, annulation, rechargement, quota, stockage corrompu, réimport et export ZIP.
- Tester Chrome/Edge Windows et le parcours import sur S25 avec navigateur et version relevés. Capture directe facultative : marquer non testée si non exécutée.
- Tester les builds statiques à la racine et sous un chemin de projet, workers/modèles, manifeste, scope du service worker, HTTPS, installation et hors connexion. Aucune requête vers une API Python inexistante.
- Vérifier par le réseau qu'aucune pièce du participant ne quitte le navigateur dans le mode statique. Vérifier le contenu du paquet publiable : aucune pièce privée, clé ou export de session.
- Distinguer test automatisé, simulation et essai réel. Toute vérification non exécutée porte la mention « non testé ».

## 7. Livrables et lots

Ordre : architecture et critères → réception PDF/images → normalisation → extraction navigateur → contrôle V1/V2 et dossier → sauvegarde/export → recette et guide → paquet de déploiement. Garder un parcours utilisable entre les lots ; pas de migration de framework sans nécessité démontrée.

Livrer code, tests, dix exemples fictifs indexés, README actualisé, RECETTE avec limites observées, ZIP propre et instructions GitHub Pages/cPanel. Fournir un guide d'utilisation illustré : préparation du PDF au téléphone, récupération d'une pièce jointe, import, normalisation, contrôle, export, reprise et résolution d'erreurs. Les captures doivent correspondre à l'application réellement livrée ; séparer les fonctions disponibles des évolutions prévues.

Préparer une checklist de publication avec destination exacte, contenu du paquet, test de confidentialité, commande de build et retour arrière. Choisir l'hébergement effectif lorsque la cible et les accès sont connus. La publication sera exécutée sur instruction explicite ; ne pas laisser une procédure de déploiement automatique active par défaut.

## 8. Références techniques et limites

- GitHub Pages est statique et n'exécute pas Python : https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- Les applications serveur cPanel dépendent des fonctions activées par l'hébergeur : https://docs.cpanel.net/cpanel/software/application-manager/

L'atelier simule un flux documentaire protégé de la production. Les règles fiscales, numérotation réelle, écritures, intégrations métier et facturation électronique sont hors périmètre. Ne revendiquer aucune conformité ni fiabilité OCR générale sur la base des dix exemples.
