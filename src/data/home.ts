import type { HomeContent } from "../types";

export const home: HomeContent = {
  eyebrow: "Musée virtuel · Mémoire de 2006 à 2026",
  title: "HUMANITY 2046",
  // Une seule phrase d'appel, bien visible.
  tagline:
    "Entrez et faites revivre les réussites de l'humanité avant qu'elles ne s'effacent.",
  // Le contexte, en second plan.
  story:
    "Nous sommes en 2046. Ce musée garde la mémoire des grandes réussites de 2006 à 2026, mais ces souvenirs pâlissent peu à peu. Chaque exposition que vous ouvrez retrouve ses couleurs.",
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
