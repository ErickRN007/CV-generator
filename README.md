# SkyCV — Créateur de CV sans base de données

Site statique en **HTML + JavaScript + Tailwind CSS** : choix du type de CV → choix du design → saisie dynamique avec aperçu en direct → export **PDF** ou **Word**.

## Lancer le site

Ouvrez simplement `index.html` dans votre navigateur (double-clic), ou utilisez l'extension VS Code **Live Server**.
Une connexion Internet est nécessaire pour charger Tailwind (CDN), les polices Google, html2canvas et jsPDF.

## Structure

```
index.html        Pages (accueil 3D/parallaxe + créateur en 4 étapes)
css/style.css     Effets 3D, parallaxe, dark mode, styles des 8 maquettes de CV
js/data.js        Types de CV, designs, palettes et contenus d'exemple
js/templates.js   Rendu HTML des maquettes (format A4)
js/export.js      Export PDF (html2canvas + jsPDF), Word (.doc), impression, JSON
js/app.js         Navigation, formulaire dynamique, sauvegarde locale, animations
```

## Fonctionnalités

- 6 types de CV (Professionnel, Stage & Alternance, Étudiant, Créatif, Tech, Académique) × 8 designs × 9 couleurs (+ couleur personnalisée)
- Formulaire dynamique : ajout / suppression / réorganisation des expériences, formations, compétences, langues, projets, certifications
- Photo (recadrée automatiquement), aperçu en direct, indicateur du nombre de pages
- Mode sombre (mémorisé), animations 3D (pile de CV, cartes inclinables) et parallaxe
- Aucune base de données : sauvegarde automatique dans le `localStorage` + export/import `.json`

## Ajouter un design

1. Ajoutez une entrée dans `DESIGNS` (`js/data.js`) avec un `layout` : `sidebar`, `columns` ou `single`.
2. Ajoutez ses styles dans `css/style.css` sous `.cv-<id>`.
