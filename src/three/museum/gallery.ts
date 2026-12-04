/*
 * Matière d'une salle de musée : murs clairs, sol de bois, cadres sombres et
 * cartels blancs. Ce sont des constantes de la scène 3D (pas des tokens du
 * site) : elles donnent l'ambiance « galerie », et restent distinctes du thème
 * sombre de l'interface.
 */
export const GALLERY = {
  /** Teintes multipliées aux textures (plâtre, parquet, marbre). */
  wall: "#F2EEE6",
  hallWall: "#D9DCDF",
  ceiling: "#F7F5F0",
  parquetTint: "#E8DDD0",
  marbleTint: "#E6E4E0",
  floor: "#4A3A2E",
  frame: "#2A1F18",
  /** Plinthes et moulures. */
  plinth: "#3B3732",
  molding: "#F4F1EA",
  /** Passe-partout d'un tirage, et celui, sombre, d'une projection. */
  mat: "#F3EFE6",
  projectionMat: "#17142A",
  /** Métal des rails, des spots et des pieds de banc. */
  metal: "#2B2C30",
  bench: "#6B4A32",
  glass: "#DDEBF2",
  /** Lumière des spots, et celle, plus froide, des projections. */
  light: "#FFF1DC",
  projectionLight: "#D6E4FF",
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
