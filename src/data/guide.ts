/*
 * Textes du guide dans la visite 3D : ce que le guide dit pendant la visite
 * guidée, et les indices affichés à l'écran. Ils vivent ici, pas dans la scène.
 */

export const guideVisit = {
  /** Annonce à l'écran quand la visite guidée commence. */
  noticeTitle: "Visite guidée",
  noticeText: "Le guide présente les œuvres, par année. Une flèche ou Échap arrête la visite.",
  /** Fin de salle, avec une salle suivante. */
  closing: (room: string, next: string) =>
    `Fin de la salle ${room}. La salle suivante est ${next}. Je vous y conduis.`,
  /** Fin de la dernière salle. */
  end: (room: string) => `Fin de la salle ${room}. Merci pour votre visite.`,
};

/** Indice affiché une seule fois, la première fois que le visiteur vise le guide. */
export const guideFirstHint = "Approchez-vous du guide pour l'entendre";
