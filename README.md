# Portfolio

Site personnel de Lucas Narguet, en Next.js. Styles écrits en CSS, sans bibliothèque de composants.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

- `src/app/page.tsx` : accueil
- `src/projets.ts` : les projets (textes, couleurs, choix techniques, trajet)
- `src/app/projets/<projet>/page.tsx` : une étude technique par projet
- `src/components/etude.tsx` : mise en page des études, code annoté, tableau des choix, schémas
- `src/components/formulaire.tsx` : la phrase à trous qui prépare l'e-mail
- `src/components/icone.tsx`, `visuel.tsx` : le dessin et l'image de chaque projet

Pour ajouter un projet : une entrée dans `src/projets.ts`, une page dans `src/app/projets/`, un
dessin dans `icone.tsx` et une image dans `visuel.tsx`.
