import type { HomeContent } from "../types";

export const home: HomeContent = {
  eyebrow: "Musée virtuel · Mémoire 2006 – 2046",
  title: "HUMANITY 2046",
  // Une seule phrase d'appel, bien visible.
  tagline: "2046. Vos souvenirs s'effacent. Sauvez-les.",
  // Le contexte, en second plan.
  story:
    "Nous sommes en 2046. Ce musée garde la mémoire des années 2006 – 2046 : les grandes réussites réelles jusqu'en 2026, puis des projections imaginées, toujours signalées comme telles. Ces souvenirs pâlissent peu à peu. Chaque exposition que vous ouvrez retrouve ses couleurs.",
  // Entrée principale : la visite sans 3D, qui marche sur tous les appareils.
  enter: { label: "Entrer dans le musée", href: "/liste" },
  noThreeD: { label: "Version sans 3D", href: "/liste" },
  // Bouton secondaire vers la visite 3D (si src/data/site.ts la dit prête).
  visit3d: {
    label: "Visite 3D",
    href: "/musee",
    ariaLabel: "Visite 3D immersive du musée",
  },
};
