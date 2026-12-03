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
  enter: { label: "Entrer dans le musée", href: "/musee" },
  noThreeD: { label: "Version sans 3D", href: "/liste" },
};
