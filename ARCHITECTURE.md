# Architecture de l’atelier 0.2

Le site statique sert l’interface et ses dépendances. Les fichiers sélectionnés restent dans le navigateur : PDF.js lit/rend les PDF ; Tesseract.js et son modèle eng reconnaissent les images ; le contrôle existant conserve les versions V1/V2. Le serveur Python est un lanceur local et conserve son ancienne API facultative ; l’interface ne l’appelle plus.

Le dossier documentaire utilise IndexedDB `lnia-atelier-documents`, version 1. Chaque document conserve son identifiant UUID, son original Blob, son empreinte SHA-256, son origine déclarée, ses pages, ses préparations PNG et ses contrôles. Le registre historique reste dans localStorage pour préserver les données existantes. Une V1 de formulaire non validée reste temporaire ; elle peut être exportée mais n’est pas restaurée comme formulaire actif. Le ZIP inclut les originaux et le registre. Une restauration exige un atelier vide ; l’empreinte de chaque original est vérifiée. Le navigateur ne surveille aucun dossier du PC.

Normalisation disponible : rotation, redressement angulaire manuel et recadrage en pourcentage, page par page, sans remplacement de l’original. Une page PDF avec texte est lue directement si elle n’a pas été transformée ; une page scannée ou transformée passe par OCR. Le modèle eng est un point de départ testé sur les exemples, sans garantie pour l’arabe ni pour les scans dégradés.

Le lot d’exemples comprend 10 fichiers, dont un doublon et un invalide qui doivent être refusés. Le PDF de deux pages constitue une facture unique. La séparation d’un PDF contenant plusieurs factures n’est pas encore automatisée : préparer des fichiers distincts avant import. La capture caméra directe n’est pas implémentée ; importer les PDF/images préparés au téléphone.

Les dépendances sont figées dans package-lock.json et distribuées dans web/vendor avec leurs notices. npm est requis pour reconstruire les ressources ; pas pour utiliser le site préparé. L’interface n’appelle aucune API externe. Les profils navigateur et origines isolent le stockage ; les fichiers exportés restent sous la responsabilité du participant.

Les limites (10 fichiers, 10 Mio, 12 pages, 12 mégapixels) sont provisoires et ne constituent pas une validation de performances S25. Le guide et la recette distinguent les essais réels des fonctionnalités non testées.

## Version 0.3 — navigation et Vite

La migration Vite est explicitement demandée par l’utilisateur. L’application conserve ses modules et ses clés de stockage ; la navigation par fragment affiche un seul panneau, sans recréer les formulaires. L’extraction mène à l’étape de contrôle. Le build optimise et découpe les modules, distribue PDF/OCR en ressources statiques et génère le cache à partir des assets compilés. `npm run test:build` exerce le véritable paquet à la racine et sous un sous-chemin.
