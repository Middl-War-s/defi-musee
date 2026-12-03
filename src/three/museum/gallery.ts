/*
 * Matière d'une salle de musée : murs clairs, sol de bois, cadres sombres et
 * cartels blancs. Ce sont des constantes de la scène 3D (pas des tokens du
 * site) : elles donnent l'ambiance « galerie », et restent distinctes du thème
 * sombre de l'interface.
 */
export const GALLERY = {
  wall: "#E7E3DA",
  ceiling: "#2B2E33",
  floor: "#4A3A2E",
  frame: "#2A1F18",
  light: "#FFF1DC",
  cartelPanel: "#F4F1EA",
  cartelInk: "#1A1A1A",
  cartelMuted: "#55524C",
} as const;

/** Mélange deux couleurs #rrggbb : t = 0 donne a, t = 1 donne b. */
export function mixHex(a: string, b: string, t: number): string {
  const channels = (hex: string) => [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16));
  const from = channels(a);
  const to = channels(b);
  return `#${from
    .map((value, i) => Math.round(value + (to[i] - value) * t).toString(16).padStart(2, "0"))
    .join("")}`;
}
