import { getExhibitionsByRoom, getQuizByRoom, getRooms } from "@/src/data";
import type { Exhibition, Room } from "@/src/types";

/*
 * Plan du musée, en mètres (x et z au sol, y pour la hauteur).
 * Ce fichier ne fait que du calcul, sans three : la scène et les points de vue
 * (views.ts) s'appuient tous sur lui.
 *
 * - Le hall est un rectangle de 18 m de profondeur (nord-sud), avec la Terre
 *   au centre. Sa longueur (est-ouest) grandit avec le nombre de salles.
 * - Les salles s'ouvrent sur les murs nord et sud du hall, chacune par une
 *   porte : d'abord au nord, puis au sud. Toutes les salles de getRooms() ont
 *   leur place, quel que soit leur nombre.
 * - Une salle fait 9 m de large : les œuvres sont accrochées aux deux murs
 *   latéraux, chacune avec son cartel. La profondeur dépend du nombre
 *   d'œuvres.
 * - Tout le contenu vient de src/data : ajouter une salle ou une exposition
 *   suffit.
 */

export const HALL_HALF = 9;
export const WALL_T = 0.4;
export const WALL_H = 4.2;
export const DOOR_HALF = 1.6;
export const PILLAR_HEIGHT = 3;
/** Hauteur des yeux du visiteur. */
export const EYE_HEIGHT = 1.65;
export const PANEL = { width: 1.5, height: 0.94, y: 1.6 };
/** Cadre en bois autour de chaque œuvre. */
export const FRAME = { width: 0.05, depth: 0.05 };
/** Cartel : une plaque blanche sous le cadre, lisible de près. */
export const CARTEL = { width: 0.85, height: 0.32, y: 0.9 };

const ROOM_HALF_WIDTH = 4.5;
const WALL_FACE = ROOM_HALF_WIDTH - WALL_T / 2; // face intérieure des murs de salle
const MIN_ROOM_DEPTH = 14;
const SLOT_START = 3.6; // distance de l'entrée au premier rang
const SLOT_STEP = 3.4; // espacement entre deux rangs
const PICTURE_GAP = 0.06; // le cadre se tient à 6 cm du mur
const CONSOLE_INSET = 1.7; // la borne de quiz est à 1,7 m du mur du fond
const PILLAR_WIDTH = 0.16;
const RUNNER_HALF = 0.8; // largeur du tapis central (1,6 m)
const FLOOR_VIEW = 0.8; // le point au sol de référence est à 0,8 m du mur
const ROOM_PITCH = 2 * ROOM_HALF_WIDTH + WALL_T + 1.2; // deux portes voisines sont à 10,6 m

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
  /** Le cartel : sous le cadre, même orientation. */
  cartel: Pose;
};

export type ConsoleSlot = { box: Box; center: Vec2; screen: Pose };

export type DoorLayout = {
  room: Room;
  origin: Vec2;
  dir: Vec2;
  pillars: Box[];
  beam: Box;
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
  runner: Box;
  walls: Box[];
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
  rooms: RoomLayout[];
  doors: DoorLayout[];
  /** Volumes que le visiteur ne traverse pas (murs, piliers, socles, bornes). */
  colliders: Box[];
};

/** Repère d'un côté du hall : origine sur le mur, `dir` vers la salle, `lat` le long du mur. */
type Frame = { origin: Vec2; dir: Vec2; lat: Vec2 };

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
  return {
    exhibition,
    center: at(frame, side * (WALL_FACE - FLOOR_VIEW), v),
    panel: { pos: at(frame, side * (WALL_FACE - PICTURE_GAP), v), facing: inward },
    cartel: { pos: at(frame, side * (WALL_FACE - 0.012), v), facing: inward },
  };
}

function buildRoom(room: Room, frame: Frame): RoomLayout {
  const exhibitions = getExhibitionsByRoom(room.id);
  const depth = roomDepth(exhibitions.length);
  const consoleV = depth - CONSOLE_INSET;
  const hasQuiz = getQuizByRoom(room.id).length > 0;

  return {
    room,
    depth,
    floor: boxOf(frame, -WALL_FACE, WALL_FACE, 0, depth),
    runner: boxOf(frame, -RUNNER_HALF, RUNNER_HALF, 0, depth),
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
        boxOf(frame, DOOR_HALF - PILLAR_WIDTH, DOOR_HALF, -WALL_T / 2, WALL_T / 2),
        boxOf(frame, -DOOR_HALF, -DOOR_HALF + PILLAR_WIDTH, -WALL_T / 2, WALL_T / 2),
      ],
      beam: boxOf(frame, -DOOR_HALF, DOOR_HALF, -WALL_T / 2, WALL_T / 2),
      veil: at(frame, 0, 0),
      hallLabel: { pos: at(frame, 0, -0.3), facing: opposite(frame.dir) },
      roomLabel: { pos: at(frame, 0, 0.3), facing: frame.dir },
    },
  };
}

/** Positions des portes le long d'un mur du hall, centrées sur x = 0. */
function doorOffsets(count: number): number[] {
  return Array.from({ length: count }, (_, index) => (index - (count - 1) / 2) * ROOM_PITCH);
}

/** Mur du hall le long de x (nord ou sud), percé d'une porte à chaque position. */
function wallWithDoors(z: number, halfX: number, doors: number[]): Box[] {
  const zs = { minZ: z - WALL_T / 2, maxZ: z + WALL_T / 2 };
  const boxes: Box[] = [];
  let from = -halfX - WALL_T / 2;
  for (const x of doors) {
    boxes.push({ minX: from, maxX: x - DOOR_HALF, ...zs });
    from = x + DOOR_HALF;
  }
  boxes.push({ minX: from, maxX: halfX + WALL_T / 2, ...zs });
  return boxes;
}

function buildLayout(): MuseumLayout {
  // Toutes les salles de src/data, quel que soit leur nombre : d'abord le mur
  // nord du hall (de gauche à droite), puis le mur sud.
  const rooms = getRooms();
  const northCount = Math.ceil(rooms.length / 2);
  const north = doorOffsets(northCount);
  const south = doorOffsets(rooms.length - northCount);
  const halfX = Math.max(HALL_HALF, (northCount * ROOM_PITCH) / 2);

  const roomLayouts = rooms.map((room, index) => {
    const onNorth = index < northCount;
    const x = onNorth ? north[index] : south[index - northCount];
    // `dir` va du hall vers la salle ; `lat` vers la droite de qui y entre.
    const frame: Frame = onNorth
      ? { origin: { x, z: -HALL_HALF }, dir: { x: 0, z: -1 }, lat: { x: 1, z: 0 } }
      : { origin: { x, z: HALL_HALF }, dir: { x: 0, z: 1 }, lat: { x: -1, z: 0 } };
    return buildRoom(room, frame);
  });

  const hallPedestal: Box = { minX: -1.2, maxX: 1.2, minZ: -1.2, maxZ: 1.2 };
  const hallWalls: Box[] = [
    ...wallWithDoors(-HALL_HALF, halfX, north),
    ...wallWithDoors(HALL_HALF, halfX, south),
    { minX: -halfX - WALL_T / 2, maxX: -halfX + WALL_T / 2, minZ: -HALL_HALF, maxZ: HALL_HALF },
    { minX: halfX - WALL_T / 2, maxX: halfX + WALL_T / 2, minZ: -HALL_HALF, maxZ: HALL_HALF },
  ];

  const colliders: Box[] = [
    ...hallWalls,
    hallPedestal,
    ...roomLayouts.flatMap((layout) => [
      ...layout.walls,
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
    hallFloor: { minX: -halfX, maxX: halfX, minZ: -HALL_HALF, maxZ: HALL_HALF },
    hallWalls,
    hallPedestal,
    rooms: roomLayouts,
    doors: roomLayouts.map((layout) => layout.door),
    colliders,
  };
}

export const museumLayout: MuseumLayout = buildLayout();
