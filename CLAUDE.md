# HUMANITY 2046

Musée virtuel 3D réalisé pour la Nuit de l'Info.

@AGENTS.md

## Stack

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS v4 : pas de `tailwind.config`, les tokens sont dans `app/globals.css` (`@theme`)
- 3D : `three`, `@react-three/fiber`, `@react-three/drei`
- État global : `zustand`
- ESLint (`npm run lint`)

## Structure

```
app/              Routes (App Router), à la racine (pas de src/app)
  layout.tsx      Polices + layout racine
  globals.css     Tailwind + design tokens
  page.tsx        Accueil
  musee/page.tsx  Page du musée (3D)
  liste/page.tsx  Version sans 3D
src/
  three/          Composants 3D (scènes, objets, caméras)
  features/       Composants d'interface (fiche, passeport, quiz, aide)
  data/           Données : salles, expositions, quiz + fonctions get*
  stores/         Stores zustand (passeport)
  types/          Types partagés (Exhibition, Room, QuizQuestion)
public/           Fichiers statiques (modèles, textures, images)
```

Alias : `@/*` pointe vers la racine. On importe donc `@/src/three/...`, `@/app/...`.

Variables d'environnement : voir `.env.example` et les copier dans `.env.local`, qui n'est jamais commité.

## Couleurs et polices

| Token     | Valeur    | Classes Tailwind            |
|-----------|-----------|-----------------------------|
| `bg`      | `#081421` | `bg-bg`                     |
| `surface` | `#102A43` | `bg-surface`                |
| `accent`  | `#00D9FF` | `text-accent`, `bg-accent`  |
| `accent2` | `#8B5CF6` | `text-accent2`, `bg-accent2`|
| `text`    | `#F2F6FA` | `text-text`                 |
| `muted`   | `#9FB3C8` | `text-muted`                |

- Space Grotesk pour les titres : appliquée automatiquement aux `h1`–`h6`, sinon `font-display`
- Inter pour le texte : police par défaut (`font-sans`)

Utiliser ces tokens plutôt que des couleurs en dur (`#...`, `zinc-*`, etc.).

## Règles

1. **Une tâche par prompt.** Faire uniquement ce qui est demandé, puis s'arrêter.
2. **Composants 3D :**
   - tout composant qui utilise three, R3F ou drei commence par `"use client"`
   - il est chargé depuis les pages avec `next/dynamic` et `{ ssr: false }` :
     ```tsx
     const Scene = dynamic(() => import("@/src/three/Scene"), { ssr: false });
     ```
     Avec l'App Router, `ssr: false` n'est permis que dans un composant client : faire ce `dynamic` dans un petit wrapper `"use client"`, pas directement dans un `page.tsx` serveur.
3. **Ne pas toucher aux fichiers d'un autre.** Chacun travaille sur sa branche et dans ses propres dossiers ou fichiers :

   | Qui | Possède | Périmètre |
   |-----|---------|-----------|
   | Cheikh | `app/page.tsx`, `app/liste/`, `src/types/`, `src/data/`, `src/stores/`, `src/features/` | Interface, données, logique : accueil, version sans 3D, fiches, passeport, quiz, aide |
   | Oumar | `app/musee/`, `src/three/` | 3D : hall, salles, portails |
   | Communs | `app/layout.tsx`, `app/globals.css`, `package.json`, `tsconfig.json`, configs ESLint et Next, `CLAUDE.md` | Modification après accord de l'équipe |

   Oumar importe les fichiers de Cheikh (types, données, stores, composants) dans `/musee` sans les modifier. S'il lui faut un changement, il le demande à Cheikh. De même, si une tâche semble exiger de modifier un fichier d'un autre ou un fichier commun, le signaler au lieu de le faire.
4. Ne jamais commiter de secrets : les clés vont dans `.env.local`.
5. Avant de rendre la main : `npm run lint` et `npm run build` doivent passer.
