# HUMANITY 2046

Musée virtuel 3D réalisé pour la Nuit de l'Info.

Stack : Next.js (App Router), TypeScript, Tailwind CSS, three.js / React Three Fiber, zustand.

## Lancer le projet

Prérequis : Node.js 20.9 ou plus récent.

```bash
git clone https://github.com/Middl-War-s/musee-2046.git
cd musee-2046
npm install
cp .env.example .env.local   # puis remplir les valeurs si besoin
npm run dev
```

Ouvrir http://localhost:3000.

## Scripts

| Commande        | Rôle                                 |
|-----------------|--------------------------------------|
| `npm run dev`   | Serveur de développement             |
| `npm run build` | Build de production                  |
| `npm run start` | Lance le build de production         |
| `npm run lint`  | Vérifie le code avec ESLint          |

Les conventions du projet (structure, couleurs, règles) sont dans [CLAUDE.md](CLAUDE.md).
