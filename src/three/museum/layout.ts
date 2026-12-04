import { getExhibitionsByRoom, getQuizByRoom, getRooms } from "@/src/data";
import type { Exhibition, Room } from "@/src/types";

/*
 * Plan du musée, en mètres (x et z au sol, y pour la hauteur).
 * Ce fichier ne fait que du calcul, sans three : la scène et les points de vue
 * (views.ts) s'appuient tous sur lui.
 *
 * - Le hall est un carré de 18 m de côté, haut de 7 m, avec la Terre au centre.
 * - Chaque salle a sa porte dans le hall : une par côté, sauf au Nord où deux
 *   salles de 9 m tiennent côte à côte (voir OPENINGS).
 * - Une salle fait 9 m de large : les œuvres sont accrochées aux deux murs
 *   latéraux, chacune avec son cartel. La profondeur dépend du nombre
 *   d'œuvres.
 * - Tout le contenu vient de src/data : ajouter une salle ou une exposition
 *   suffit.
 */

export const HALL_HALF = 9;
export const HALL_H = 7;
export const WALL_T = 0.4;
export const WALL_H = 4.2;
export const DOOR_HALF = 1.6;
/** Largeur de l'encadrement de pierre, de chaque côté de la baie. */
export const DOOR_JAMB = 0.22;
export const PILLAR_HEIGHT = 3;
/** Rayon du fût des colonnes du hall. */
export const COLUMN_R = 0.35;
export const BENCH_H = 0.45;
export const COUNTER_H = 1.05;
/** Hauteur des yeux du visiteur : 1,65 m, une taille d'adulte moyenne. */
export const EYE_HEIGHT = 1.65;
/** L'image d'une œuvre. Encadrée, l'œuvre mesure 1,56 × 1,11 m, centrée à 1,5 m du sol. */
export const PANEL = { width: 1.2, height: 0.75, y: 1.5 };
/** Passe-partout : marge autour de l'image. */
export const MAT = 0.12;
/** Cadre autour du passe-partout. */
export const FRAME = { width: 0.06, depth: 0.06 };
/** Largeur et hauteur hors tout d'une œuvre encadrée. */
export const FRAMED = {
  width: PANEL.width + 2 * (MAT + FRAME.width),
  height: PANEL.height + 2 * (MAT + FRAME.width),
};
/** Cartel : une petite plaque claire à droite du cadre, à hauteur de lecture. */
export const CARTEL = { width: 0.4, height: 0.26, y: 1.3, gap: 0.16 };
/** Spots de plafond : sur un rail à 1,4 m du mur, sous le plafond. */
export const SPOT_FROM_WALL = 1.4;
export const SPOT_HEIGHT = WALL_H - 0.2;

const ROOM_HALF_WIDTH = 4.5;
const WALL_FACE = ROOM_HALF_WIDTH - WALL_T / 2; // face intérieure des murs de salle
const MIN_ROOM_DEPTH = 14;
const SLOT_START = 3.6; // distance de l'entrée au premier rang
const SLOT_STEP = 3.4; // espacement entre deux rangs
const PICTURE_GAP = 0.06; // le cadre se tient à 6 cm du mur
const CONSOLE_INSET = 1.7; // la borne de quiz est à 1,7 m du mur du fond
const VITRINE_U = 2.6; // la vitrine est à 2,6 m de l'axe, à gauche de la borne
const JAMB_PROUD = WALL_T / 2 + 0.06; // l'encadrement déborde de 6 cm de chaque côté du mur
const FLOOR_VIEW = 0.8; // le point au sol de référence est à 0,8 m du mur
const WALL_FACE_HALL = HALL_HALF - WALL_T / 2; // face intérieure des murs du hall
const COLUMN_AT = 6; // colonnes d'angle, à 3 m des murs du hall

export type Side = "N" | "E" | "S" | "W";
export type Vec2 = { x: number; z: number };
export type Box = { minX: number; maxX: number; minZ: number; maxZ: number };
/** Une position, et la direction vers laquelle la face avant est tournée. */
export type Pose = { pos: Vec2; facing: Vec2 };

export type ExhibitSlot = {
  exhibition: Exhibition;
  /** Point au sol devant l'œuvre (pour le halo). */
  center: Vec2;
  /** Le cadre : position sur le mur, face tournée vers la salle. */
  panel: Pose;
  /** Le cartel : à droite du cadre (pour qui le regarde), même orientation. */
  cartel: Pose;
};

/** Une vitrine : `box` au sol, `facing` vers l'allée centrale. */
export type VitrineSlot = { box: Box; center: Vec2; facing: Vec2 };

export type ConsoleSlot = { box: Box; center: Vec2; screen: Pose };

export type DoorLayout = {
  room: Room;
  origin: Vec2;
  dir: Vec2;
  /** Les deux montants de l'encadrement, dans la baie. */
  pillars: Box[];
  /** Le linteau, au-dessus de la baie. */
  beam: Box;
  /** La bande de couleur de la salle, juste sous le linteau. */
  inlay: Box;
  veil: Vec2;
  hallLabel: Pose;
  roomLabel: Pose;
};

/** Place du guide de salle : `pos` au sol, `idle` la direction de repos (vers la porte). */
export type GuideSlot = { pos: Vec2; idle: Vec2 };

export type RoomLayout = {
  room: Room;
  depth: number;
  floor: Box;
  walls: Box[];
  /** Bancs au milieu de la salle, entre deux rangs d'œuvres. */
  benches: Box[];
  vitrine: VitrineSlot;
  /** Rails des spots, au plafond. */
  rails: Box[];
  light: Vec2;
  slots: ExhibitSlot[];
  console: ConsoleSlot | null;
  guide: GuideSlot;
  door: DoorLayout;
};

export type MuseumLayout = {
  hallFloor: Box;
  hallWalls: Box[];
  hallPedestal: Box;
  /** Centres des colonnes du hall (rayon COLUMN_R). */
  hallColumns: Vec2[];
  /** Bancs le long des murs Est et Ouest. */
  hallBenches: Box[];
  /** Comptoir d'accueil, contre le mur Sud. */
  hallCounter: Box;
  rooms: RoomLayout[];
  doors: DoorLayout[];
  /** Volumes que le visiteur ne traverse pas (murs, colonnes, mobilier, socles, bornes). */
  colliders: Box[];
};

/** Repère d'un côté du hall : origine sur le mur, `dir` vers la salle, `lat` le long du mur. */
type Frame = { origin: Vec2; dir: Vec2; lat: Vec2 };

const SIDES: readonly Side[] = ["N", "E", "S", "W"];

const FRAMES: Record<Side, Frame> = {
  N: { origin: { x: 0, z: -HALL_HALF }, dir: { x: 0, z: -1 }, lat: { x: 1, z: 0 } },
  E: { origin: { x: HALL_HALF, z: 0 }, dir: { x: 1, z: 0 }, lat: { x: 0, z: 1 } },
  S: { origin: { x: 0, z: HALL_HALF }, dir: { x: 0, z: 1 }, lat: { x: -1, z: 0 } },
  W: { origin: { x: -HALL_HALF, z: 0 }, dir: { x: -1, z: 0 }, lat: { x: 0, z: -1 } },
};

/** Ouvertures du hall, une par salle, dans l'ordre de getRooms(). */
const TWIN_U = HALL_HALF / 2; // deux salles de 9 m côte à côte sur le mur Nord
const OPENINGS: readonly { side: Side; u: number }[] = [
  { side: "N", u: -TWIN_U },
  { side: "N", u: TWIN_U },
  { side: "E", u: 0 },
  { side: "S", u: 0 },
  { side: "W", u: 0 },
];

/** Point de coordonnées (u le long du mur, v vers la salle) dans le repère. */
function at(frame: Frame, u: number, v: number): Vec2 {
  return {
    x: frame.origin.x + frame.lat.x * u + frame.dir.x * v,
    z: frame.origin.z + frame.lat.z * u + frame.dir.z * v,
  };
}

/** Boîte axis-aligned couvrant le rectangle (u0..u1, v0..v1) du repère. */
function boxOf(frame: Frame, u0: number, u1: number, v0: number, v1: number): Box {
  const corners = [at(frame, u0, v0), at(frame, u1, v0), at(frame, u0, v1), at(frame, u1, v1)];
  const xs = corners.map((c) => c.x);
  const zs = corners.map((c) => c.z);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minZ: Math.min(...zs),
    maxZ: Math.max(...zs),
  };
}

/** Un côté du hall, percé d'une baie de 3,2 m à chaque position `openings` (triées). */
function hallWallBoxes(frame: Frame, openings: number[]): Box[] {
  const edges = [-HALL_HALF - WALL_T / 2];
  for (const u of openings) edges.push(u - DOOR_HALF, u + DOOR_HALF);
  edges.push(HALL_HALF + WALL_T / 2);
  const boxes: Box[] = [];
  for (let i = 0; i < edges.length; i += 2) {
    boxes.push(boxOf(frame, edges[i], edges[i + 1], -WALL_T / 2, WALL_T / 2));
  }
  return boxes;
}

const opposite = (d: Vec2): Vec2 => ({ x: -d.x, z: -d.z });

/** Lacet de la caméra (elle regarde vers -Z) pour regarder dans la direction `d`. */
export function lookYaw(d: Vec2): number {
  return Math.atan2(-d.x, -d.z);
}

/** Rotation Y d'un plan ou d'un objet dont la face avant (+Z) est tournée vers `d`. */
export function faceYaw(d: Vec2): number {
  return Math.atan2(d.x, d.z);
}

export function roomDepth(exhibitionCount: number): number {
  return Math.max(MIN_ROOM_DEPTH, Math.ceil(exhibitionCount / 2) * SLOT_STEP + 6);
}

function exhibitSlot(frame: Frame, exhibition: Exhibition, index: number): ExhibitSlot {
  const side = index % 2 === 0 ? -1 : 1; // -1 : mur gauche, +1 : mur droit, vus depuis l'entrée
  const v = SLOT_START + Math.floor(index / 2) * SLOT_STEP;
  const inward = { x: -side * frame.lat.x, z: -side * frame.lat.z }; // vers l'allée centrale
  // La droite de qui regarde le mur : le long du mur, vers le fond ou vers l'entrée.
  const right = { x: inward.z, z: -inward.x };
  const toRight = (right.x * frame.dir.x + right.z * frame.dir.z) * (FRAMED.width / 2 + CARTEL.gap + CARTEL.width / 2);
  return {
    exhibition,
    center: at(frame, side * (WALL_FACE - FLOOR_VIEW), v),
    panel: { pos: at(frame, side * (WALL_FACE - PICTURE_GAP), v), facing: inward },
    cartel: { pos: at(frame, side * (WALL_FACE - 0.012), v + toRight), facing: inward },
  };
}

function buildRoom(room: Room, frame: Frame): RoomLayout {
  const exhibitions = getExhibitionsByRoom(room.id);
  const depth = roomDepth(exhibitions.length);
  const consoleV = depth - CONSOLE_INSET;
  const hasQuiz = getQuizByRoom(room.id).length > 0;
  const rows = Math.ceil(exhibitions.length / 2);
  // Un banc tous les trois rangs, entre deux rangs, dans l'axe de la salle.
  const benches: Box[] = [];
  for (let row = 1; row + 1 < rows; row += 3) {
    const v = SLOT_START + (row + 0.5) * SLOT_STEP;
    benches.push(boxOf(frame, -BENCH.halfWidth, BENCH.halfWidth, v - BENCH.halfLength, v + BENCH.halfLength));
  }
  const railU = WALL_FACE - PICTURE_GAP - SPOT_FROM_WALL;
  const quizRailV = consoleV - 0.32 - SPOT_FROM_WALL;
  const vitrineV = depth - CONSOLE_INSET;

  return {
    room,
    depth,
    floor: boxOf(frame, -WALL_FACE, WALL_FACE, 0, depth),
    walls: [
      boxOf(frame, -ROOM_HALF_WIDTH - WALL_T / 2, -ROOM_HALF_WIDTH + WALL_T / 2, 0, depth + WALL_T / 2),
      boxOf(frame, ROOM_HALF_WIDTH - WALL_T / 2, ROOM_HALF_WIDTH + WALL_T / 2, 0, depth + WALL_T / 2),
      boxOf(
        frame,
        -ROOM_HALF_WIDTH - WALL_T / 2,
        ROOM_HALF_WIDTH + WALL_T / 2,
        depth - WALL_T / 2,
        depth + WALL_T / 2,
      ),
    ],
    benches,
    vitrine: {
      box: boxOf(frame, -VITRINE_U - VITRINE.halfWidth, -VITRINE_U + VITRINE.halfWidth, vitrineV - VITRINE.halfDepth, vitrineV + VITRINE.halfDepth),
      center: at(frame, -VITRINE_U, vitrineV),
      facing: frame.lat,
    },
    rails: [
      boxOf(frame, -railU - RAIL / 2, -railU + RAIL / 2, 0.6, depth - 0.6),
      boxOf(frame, railU - RAIL / 2, railU + RAIL / 2, 0.6, depth - 0.6),
      boxOf(frame, -railU, railU, quizRailV - RAIL / 2, quizRailV + RAIL / 2),
    ],
    light: at(frame, 0, depth / 2),
    slots: exhibitions.map((exhibition, index) => exhibitSlot(frame, exhibition, index)),
    // Côté droit, à 1,6 m de l'axe et 5 m de la porte : dans le champ de vue
    // depuis le point d'entrée (2,5 m, face à la salle), hors du tapis (±0,8 m)
    // et entre les rangées d'œuvres.
    guide: { pos: at(frame, 1.6, 5), idle: opposite(frame.dir) },
    console: hasQuiz
      ? {
          box: boxOf(frame, -0.45, 0.45, consoleV - 0.3, consoleV + 0.3),
          center: at(frame, 0, consoleV),
          screen: { pos: at(frame, 0, consoleV - 0.32), facing: opposite(frame.dir) },
        }
      : null,
    door: {
      room,
      origin: frame.origin,
      dir: frame.dir,
      pillars: [
        boxOf(frame, DOOR_HALF - DOOR_JAMB, DOOR_HALF, -JAMB_PROUD, JAMB_PROUD),
        boxOf(frame, -DOOR_HALF, -DOOR_HALF + DOOR_JAMB, -JAMB_PROUD, JAMB_PROUD),
      ],
      beam: boxOf(frame, -DOOR_HALF, DOOR_HALF, -JAMB_PROUD, JAMB_PROUD),
      inlay: boxOf(frame, -DOOR_HALF + DOOR_JAMB, DOOR_HALF - DOOR_JAMB, -WALL_T / 2, WALL_T / 2),
      veil: at(frame, 0, 0),
      // Plaques posées sur le linteau, de part et d'autre.
      hallLabel: { pos: at(frame, 0, -JAMB_PROUD - 0.015), facing: opposite(frame.dir) },
      roomLabel: { pos: at(frame, 0, JAMB_PROUD + 0.015), facing: frame.dir },
    },
  };
}

/** Banc : 1,6 m de long, 0,5 m de large. */
export const BENCH = { halfLength: 0.8, halfWidth: 0.25, seat: 0.46 };
/** Vitrine : socle de 0,9 × 0,6 m, haut de 0,95 m, et sa cloche de verre. */
export const VITRINE = { halfWidth: 0.45, halfDepth: 0.3, base: 0.95, glass: 0.42 };
/** Largeur d'un rail de spots. */
const RAIL = 0.05;

function buildLayout(): MuseumLayout {
  // Une porte par salle. Les salles en trop (au-delà de OPENINGS) restent
  // visibles dans la version sans 3D, en attendant une nouvelle aile.
  const allRooms = getRooms();
  const rooms = allRooms.slice(0, OPENINGS.length);
  if (allRooms.length > rooms.length) {
    console.warn(
      `Le plan 3D prévoit ${OPENINGS.length} salles au plus : ${allRooms
        .slice(OPENINGS.length)
        .map((room) => room.id)
        .join(", ")} non affichée(s) en 3D.`,
    );
  }

  const roomLayouts: RoomLayout[] = rooms.map((room, index) => {
    const opening = OPENINGS[index];
    const base = FRAMES[opening.side];
    return buildRoom(room, { ...base, origin: at(base, opening.u, 0) });
  });

  const hallWalls = SIDES.flatMap((side) =>
    hallWallBoxes(
      FRAMES[side],
      OPENINGS.slice(0, rooms.length)
        .filter((opening) => opening.side === side)
        .map((opening) => opening.u),
    ),
  );

  const hallPedestal: Box = { minX: -1.2, maxX: 1.2, minZ: -1.2, maxZ: 1.2 };
  const hallColumns: Vec2[] = [
    { x: -COLUMN_AT, z: -COLUMN_AT },
    { x: COLUMN_AT, z: -COLUMN_AT },
    { x: -COLUMN_AT, z: COLUMN_AT },
    { x: COLUMN_AT, z: COLUMN_AT },
  ];
  // Dos au mur, face au centre : 0,6 m de profondeur, 2 m de long.
  const hallBenches: Box[] = [
    { minX: -WALL_FACE_HALL, maxX: -WALL_FACE_HALL + 0.6, minZ: 2.6, maxZ: 4.6 },
    { minX: WALL_FACE_HALL - 0.6, maxX: WALL_FACE_HALL, minZ: 2.6, maxZ: 4.6 },
  ];
  const hallCounter: Box = { minX: 3, maxX: 6, minZ: WALL_FACE_HALL - 1.1, maxZ: WALL_FACE_HALL - 0.3 };

  const colliders: Box[] = [
    ...hallWalls,
    hallPedestal,
    ...hallColumns.map((c) => ({
      minX: c.x - COLUMN_R,
      maxX: c.x + COLUMN_R,
      minZ: c.z - COLUMN_R,
      maxZ: c.z + COLUMN_R,
    })),
    ...hallBenches,
    hallCounter,
    ...roomLayouts.flatMap((layout) => [
      ...layout.walls,
      ...layout.benches,
      layout.vitrine.box,
      ...layout.door.pillars,
      ...(layout.console ? [layout.console.box] : []),
      // Le guide se tient debout dans la salle : on ne le traverse pas.
      {
        minX: layout.guide.pos.x - 0.25,
        maxX: layout.guide.pos.x + 0.25,
        minZ: layout.guide.pos.z - 0.25,
        maxZ: layout.guide.pos.z + 0.25,
      },
    ]),
  ];

  return {
    hallFloor: { minX: -HALL_HALF, maxX: HALL_HALF, minZ: -HALL_HALF, maxZ: HALL_HALF },
    hallWalls,
    hallPedestal,
    hallColumns,
    hallBenches,
    hallCounter,
    rooms: roomLayouts,
    doors: roomLayouts.map((layout) => layout.door),
    colliders,
  };
}

export const museumLayout: MuseumLayout = buildLayout();
