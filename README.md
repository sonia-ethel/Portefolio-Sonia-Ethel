# Portfolio — Sonia-Ethel Montchon

Portfolio personnel, en HTML / CSS / JavaScript (sans framework).

## Pages

- `index.html` : accueil
- `about.html` : parcours, compétences, centres d'intérêt, CV téléchargeable
- `portfolio.html` : carrousel de projets et formulaire de contact
- `project.html?slug=<id>` : page de détail d'un projet (gabarit unique pour les 12 projets)

## Lancer en local

Aucune dépendance ni build : servir le dossier avec un petit serveur statique (nécessaire pour que les fichiers JSON de `locales/` et `data/` se chargent), par exemple :

```bash
python3 -m http.server 8000
```

Puis ouvrir `http://localhost:8000/index.html`.

## Structure

```
.
├── index.html
├── about.html
├── portfolio.html
├── project.html            # gabarit de page projet
├── data/
│   └── projects.json       # chiffres, couleurs, images, lien GitHub par projet
├── locales/
│   ├── fr.json              # tous les textes, y compris le détail de chaque projet
│   └── en.json
├── css/
│   ├── style.css
│   └── fonts.css            # polices Google Fonts hébergées en local
├── js/
│   ├── i18n.js
│   ├── main.js
│   └── project.js           # rendu de project.html
└── assets/
    ├── fonts/                # polices .woff2 locales
    ├── projects/             # figures réelles (vision) et générées (mln)
    └── cv/                   # emplacement du CV en PDF (à déposer)
```

## Ajouter un projet

1. Dans `data/projects.json`, ajouter une entrée avec un `slug` unique (couleur, icône, lien GitHub, technologies, et `stats`/`figures` si le projet a des chiffres vérifiés).
2. Dans `locales/fr.json`, sous `portfolio.projects.<slug>`, ajouter `badge`, `title`, `description` et un bloc `detail` (`problem`, `steps`, `limits`, et `stats`/`figures` si besoin). Faire de même dans `locales/en.json` (texte français suivi de `[TODO EN]` si la traduction n'est pas encore faite).
3. Dans `portfolio.html`, dupliquer une carte du carrousel, changer son icône, sa couleur et son lien `project.html?slug=<slug>`.

Aucun autre fichier à toucher : `project.html` est un gabarit unique qui lit ces données.
