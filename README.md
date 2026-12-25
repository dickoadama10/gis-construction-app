<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Galilée Ivoire Service

Application de gestion de Galilée Ivoire Service.

## Lancer en local

**Prerequisites:**  Node.js

1. Install dependencies:
   `npm install`
2. Configure `SUPABASE_DB_URL` dans un fichier `.env` avec l’URL PostgreSQL du projet Supabase.
3. Run the app:
   `npm run dev`

## Déployer l’application complète sur Render

L’application comprend un serveur Node/Express qui fournit les routes `/api/*`; GitHub Pages ne peut héberger que le frontend statique. Le fichier `render.yaml` décrit le service web complet.

1. Dans Render, choisissez **New > Blueprint** et connectez le dépôt GitHub `dickoadama10/gis-construction-app`, branche `main`.
2. Lors de la création du service, renseignez `SUPABASE_DB_URL` avec l’URL PostgreSQL du projet Supabase. Gardez cette valeur secrète et ne la commitez pas.
3. Lancez le déploiement; Render construit l’interface et démarre le serveur Express.

Le Blueprint utilise le forfait gratuit Render; le service peut se mettre en veille après une période d’inactivité et répondre plus lentement au premier accès.
