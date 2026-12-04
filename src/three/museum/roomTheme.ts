import type { Room } from "@/src/types";
import { GALLERY, mixHex } from "./gallery";

/*
 * Thème d'une salle : la matière et la lumière qui racontent son sujet
 * (un bloc d'hôpital pour la santé, un planétarium pour l'espace…).
 * Le thème est choisi par l'id de la salle (getRooms()) ; une salle sans
 * thème garde l'aspect « galerie » commun. La couleur de la salle n'est
 * qu'une touche (ligne au sol, liserés), jamais la matière principale.
 */

/** Motif dessiné en code (textures légères, sans fichier à charger). */
export type SurfacePattern =
  | "plain"
  | "vinyl"
  | "ceilingTiles"
  | "techTiles"
  | "woodPlanks"
  | "stone"
  | "curtain";

export type SurfaceSpec = {
  color: string;
  roughness: number;
  metalness?: number;
  pattern?: SurfacePattern;
};

export type RoomLighting = {
  color: string;
  /** Nombre de lampes, réparties sur l'axe de la salle (6 au plus). */
  count: number;
  intensity: number;
  distance: number;
  height: number;
};

/** Objets de décor connus (voir decor/index.tsx). */
export type DecorKind =
  | "lightbox"
  | "vitrine"
  | "sink"
  | "ivStand"
  | "medicalSign"
  | "rocket"
  | "satellite"
  | "telescope"
  | "ringedPlanet"
  | "serverRack"
  | "workstation"
  | "planter"
  | "plant"
  | "bench"
  | "infoPanel"
  | "seats"
  | "trophyCase"
  | "cinemaScreen"
  | "bleachers"
  | "stageLight";

export type RoomTheme = {
  floor: SurfaceSpec;
  walls: SurfaceSpec;
  ceiling: SurfaceSpec;
  /** Bande au sol dans l'axe : tapis de galerie, ou ligne de guidage d'hôpital. */
  runner: { color: string; halfWidth: number; roughness: number };
  /** Plinthe en bas des murs (null : aucune). */
  skirting: string | null;
  /** Dalles lumineuses au plafond. */
  ceilingPanels: boolean;
  /** Voûte étoilée de planétarium à la place du plafond plat. */
  starVault: boolean;
  /** Chemins de câbles suspendus sous le plafond, liseré lumineux à la couleur de la salle. */
  cableTrays: boolean;
  /** Verrière : charpente de bois et vitrage clair qui laisse entrer le jour. */
  glassRoof: boolean;
  lighting: RoomLighting;
  decor: DecorKind[];
};

type ThemeBuilder = (room: Room) => RoomTheme;

/** Aspect « galerie » : sol de bois, tapis de la couleur de la salle, lampe chaude. */
const gallery: ThemeBuilder = (room) => ({
  floor: { color: GALLERY.floor, roughness: 0.35 },
  walls: { color: GALLERY.wall, roughness: 0.9 },
  ceiling: { color: GALLERY.ceiling, roughness: 0.9 },
  runner: { color: mixHex(room.color, GALLERY.floor, 0.6), halfWidth: 0.8, roughness: 0.95 },
  skirting: null,
  ceilingPanels: false,
  starVault: false,
  cableTrays: false,
  glassRoof: false,
  lighting: { color: GALLERY.light, count: 1, intensity: 5, distance: 16, height: 3.4 },
  decor: [],
});

/**
 * Santé : un service hospitalier moderne. Murs vert d'eau très clair, sol
 * vinyle lisse, dalles lumineuses au plafond, lumière blanche froide, et une
 * ligne de guidage au sol à la couleur de la salle.
 */
const sante: ThemeBuilder = (room) => ({
  floor: { color: "#C9D3D2", roughness: 0.28, pattern: "vinyl" },
  walls: { color: "#E3ECE8", roughness: 0.75 },
  ceiling: { color: "#EEF1F1", roughness: 0.85, pattern: "ceilingTiles" },
  runner: { color: room.color, halfWidth: 0.05, roughness: 0.4 },
  skirting: "#8FA6A1",
  ceilingPanels: true,
  starVault: false,
  cableTrays: false,
  glassRoof: false,
  lighting: { color: "#EAF3FF", count: 3, intensity: 3.2, distance: 11, height: 3.6 },
  decor: ["medicalSign", "sink", "vitrine", "lightbox", "lightbox", "vitrine", "ivStand", "ivStand"],
});

/**
 * Espace : un planétarium. Salle sombre, voûte étoilée, sol sombre et lustré,
 * moquette d'allée, maquettes de fusée et de satellite sous des spots, planète
 * à anneaux suspendue. Lumière douce et peu nombreuse.
 */
const espace: ThemeBuilder = (room) => ({
  floor: { color: "#1A1D27", roughness: 0.22, metalness: 0.25 },
  walls: { color: "#1E2331", roughness: 0.92 },
  ceiling: { color: "#0B0E16", roughness: 1 },
  runner: { color: mixHex(room.color, "#151824", 0.82), halfWidth: 0.8, roughness: 0.95 },
  skirting: mixHex(room.color, "#1E2331", 0.55),
  ceilingPanels: false,
  starVault: true,
  cableTrays: false,
  glassRoof: false,
  lighting: { color: "#C9D4FF", count: 1, intensity: 3, distance: 14, height: 3.8 },
  decor: ["rocket", "telescope", "satellite", "satellite", "ringedPlanet"],
});

/**
 * Technologie : une salle de serveurs. Murs gris sombre, faux plancher
 * technique, chemins de câbles au plafond, baies aux LED discrètes et postes
 * de travail. Lumière blanche froide, lueur violette sobre (fixe, sans
 * clignotement).
 */
const technologie: ThemeBuilder = (room) => ({
  floor: { color: "#9EA3AB", roughness: 0.5, metalness: 0.1, pattern: "techTiles" },
  walls: { color: "#2C3037", roughness: 0.85 },
  ceiling: { color: "#1B1E23", roughness: 0.95 },
  runner: { color: room.color, halfWidth: 0.03, roughness: 0.4 },
  skirting: "#1A1C21",
  ceilingPanels: false,
  starVault: false,
  cableTrays: true,
  glassRoof: false,
  lighting: { color: "#DDE3FF", count: 2, intensity: 3.5, distance: 14, height: 3.5 },
  decor: ["workstation", "workstation", "serverRack", "serverRack", "serverRack", "serverRack"],
});

/**
 * Environnement : une serre, ou un pavillon naturel. Bardage de bois clair,
 * sol de pierre, verrière qui laisse entrer une lumière de jour douce,
 * plantes en pots, arbres en bacs, bancs de bois et panneaux sobres.
 */
const environnement: ThemeBuilder = (room) => ({
  floor: { color: "#B9B2A6", roughness: 0.85, pattern: "stone" },
  walls: { color: "#D9C3A0", roughness: 0.8, pattern: "woodPlanks" },
  ceiling: { color: "#E8EEF0", roughness: 0.9 },
  runner: { color: mixHex(room.color, "#8E8678", 0.55), halfWidth: 0.7, roughness: 0.9 },
  skirting: "#7A6146",
  ceilingPanels: false,
  starVault: false,
  cableTrays: false,
  glassRoof: true,
  lighting: { color: "#FFF4DE", count: 3, intensity: 3.2, distance: 12, height: 3.6 },
  decor: ["planter", "planter", "bench", "bench", "plant", "plant", "plant", "plant", "infoPanel", "infoPanel"],
});

/**
 * Culture et société : un mélange sobre de cinéma, de tribune et
 * d'hémicycle. Rideaux de velours, parquet sombre, écran, fauteuils, gradins,
 * vitrine de trophées et projecteurs. Aucun logo ni aucune marque.
 */
const societe: ThemeBuilder = (room) => ({
  floor: { color: "#5A4334", roughness: 0.45, pattern: "woodPlanks" },
  walls: { color: "#5B2234", roughness: 0.95, pattern: "curtain" },
  ceiling: { color: "#17131A", roughness: 1 },
  runner: { color: mixHex(room.color, "#2A1A22", 0.7), halfWidth: 0.8, roughness: 0.95 },
  skirting: "#2A1A22",
  ceilingPanels: false,
  starVault: false,
  cableTrays: false,
  glassRoof: false,
  lighting: { color: "#FFE9CF", count: 2, intensity: 3.6, distance: 13, height: 3.6 },
  decor: ["cinemaScreen", "bleachers", "bleachers", "trophyCase", "seats", "seats", "stageLight", "stageLight"],
});

/** Thèmes connus, par id de salle. Les autres salles gardent l'aspect galerie. */
const THEMES: Partial<Record<string, ThemeBuilder>> = { sante, espace, technologie, environnement, societe };

export function roomTheme(room: Room): RoomTheme {
  return (THEMES[room.id] ?? gallery)(room);
}
