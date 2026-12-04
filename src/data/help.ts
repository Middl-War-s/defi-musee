import type { HelpContent } from "../types";

/** Tutoriel en 4 étapes, affiché par le bouton « ? ». */
export const help: HelpContent = {
  title: "Comment visiter le musée",
  steps: [
    {
      id: "bienvenue",
      title: "Bienvenue au musée",
      text: "Les souvenirs de l'humanité, 2006 – 2046, sont en train de s'effacer : des réussites réelles jusqu'en 2026, puis des projections imaginées, signalées comme telles. Explorez les salles pour les faire revivre. Dans la visite 3D, avancez, reculez et tournez avec le clavier, et faites glisser la souris (ou le doigt) pour regarder autour de vous.",
      keys: ["Z", "Q", "S", "D", "↑", "←", "↓", "→"],
    },
    {
      id: "exposition",
      title: "Restaurer un souvenir",
      text: "Chaque exposition est une archive numérotée. Pâle et teintée, c'est un souvenir effacé : cliquez dessus (ou sur « Restaurer ce souvenir ») pour ouvrir sa fiche, et l'image retrouve ses couleurs. Fermez la fiche avec « Fermer », la touche Échap ou un clic à côté.",
    },
    {
      id: "passeport",
      title: "Le passeport",
      text: "En haut à droite, le passeport compte les expositions découvertes. Cliquez dessus pour voir votre progression salle par salle ou recommencer la visite. Votre progression reste enregistrée sur cet appareil.",
    },
    {
      id: "quiz",
      title: "Le quiz",
      text: "Chaque domaine a son quiz de 3 questions. Une explication suit chaque réponse, et votre score s'affiche à la fin. Vous pouvez recommencer autant de fois que vous le voulez.",
    },
  ],
  noThreeD: {
    text: "La 3D ne fonctionne pas, ou vous préférez une visite plus simple ? Tout le musée est accessible en version liste.",
    label: "Version sans 3D",
    href: "/liste",
  },
};
