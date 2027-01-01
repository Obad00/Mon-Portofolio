# Portfolio — Adama Dabo

Portfolio personnel d'Adama Dabo, entrepreneur et développeur à Dakar : projets, expérience, parcours, stack et contact sur une seule page. Site statique en React + Vite.

## Démarrer

```bash
npm install      # installer les dépendances
npm run dev      # serveur de développement → http://localhost:5180
npm run build    # build de production dans dist/
```

## Principe

Une seule règle graphique : un trait fin qui s'épaissit là où il se passe quelque chose. Chaque projet est une corde, et le nom en haut de page est écrit avec ces cordes. Ajouter un projet dans `src/data/projects.js` suffit : cordes, compteurs et textes sont calculés.

- `src/data/` : tous les textes
- `src/strings/` : moteur de cordes et son, en JavaScript natif
- `src/styles/tokens.css` : couleurs et police (Figtree, licence OFL)
