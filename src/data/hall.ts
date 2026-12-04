/*
 * Textes posés dans le hall de la visite 3D (plaques). Ils vivent dans
 * src/data, avec les autres textes du musée.
 */
export const hallText = {
  /** Plan des salles, sur le mur Nord. Les noms des salles sont sur leurs portes. */
  sign: { kicker: "Hall d'accueil", title: "Plan des salles", meta: "Une porte par salle" },
  /** Plaque au pied de la sphère centrale. */
  centre: { kicker: "Le temps", title: "2006 — 2046" },
} as const;
