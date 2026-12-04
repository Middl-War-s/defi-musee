import type { ListeContent } from "../types";

export const liste: ListeContent = {
  eyebrow: "Version sans 3D",
  title: "Les souvenirs de l'humanité",
  tagline:
    "Nous sommes en 2046 et les archives du musée s'effacent peu à peu. Elles couvrent les années 2006 – 2046 : des réussites réelles de l'humanité jusqu'en 2026, puis des projections imaginées, signalées comme telles. Restaurez-les une à une, puis testez votre mémoire avec le quiz de chaque salle.",
  start: "Commencer la visite",
  continue: "Continuer la visite",
  restart: "Revoir les expositions",
  back3d: {
    label: "Visite 3D",
    href: "/musee",
    ariaLabel: "Passer à la visite 3D immersive du musée",
  },
  hall: {
    title: "Le hall du musée",
    intro:
      "Au centre, la Terre. Autour, une porte par salle : entrez pour découvrir ses expositions. Chaque salle reprend ses couleurs quand toutes ses expositions sont découvertes.",
  },
  constellation: {
    title: "La constellation des souvenirs",
    intro:
      "Chaque étoile est une exposition, reliée aux autres de sa salle. Les étoiles éteintes sont des souvenirs qui s'effacent : touchez-en une pour ouvrir sa fiche et la rallumer.",
  },
  finish: "Terminer la visite",
  recap: {
    title: "Bilan de la visite",
    intro:
      "Voici les souvenirs que vous avez ravivés, salle par salle. Retournez dans une salle pour découvrir ceux qui s'effacent encore, ou testez votre mémoire avec les quiz.",
    complete:
      "Bravo, vous avez fait revivre toutes les expositions du musée.",
  },
};
