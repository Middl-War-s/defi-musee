import { getExhibitionsByRoom, getQuizByRoom, getRooms } from "@/src/data";
import type { Exhibition, Room } from "@/src/types";

/*
 * Plan du musée, en mètres (x et z au sol, y pour la hauteur).
 * Ce fichier ne fait que du calcul, sans three : la scène, les déplacements
 * et les collisions s'appuient tous sur lui.
 *
 * - Le hall est un carré de 18 m de côté, avec la Terre au centre.
 * - Chaque salle s'ouvre sur un côté du hall (N, E, S, O) par une porte.
 * - La profondeur d'une salle dépend de son nombre d'expositions. Les socles
 *   se répartissent sur deux rangs, le long des murs latéraux.
 * - Tout le contenu vient de src/data : ajouter une salle ou une exposition
 *   suffit.
 */

export const HALL_HALF = 9;
export const WALL_T = 0.4;
export const WALL_H = 4.2;
export const DOOR_HALF = 1.6;
export const PILLAR_HEIGHT = 3;
export const EYE_HEIGHT = 1.6;
export const PLAYER_RADIUS = 0.3;
export const PLINTH = { width: 1.3, depth: 0.9, height: 0.6 };
export const PANEL = { width: 1.5, height: 0.94, y: 1.6 };

const ROOM_HALF_WIDTH = 6;
const MIN_ROOM_DEPTH = 14;
const SLOT_OFFSET = 4.1; // distance latérale des socles, par rapport à l'axe
const SLOT_START = 3.6; // distance de l'entrée au premier rang
const SLOT_STEP = 3.4; // espacement entre deux rangs
const PANEL_INSET = 0.3; // le panneau se tient un peu derrière le socle
const PLAQUE_GAP = 0.01;
const CONSOLE_INSET = 1.7; // la borne de quiz est à 1,7 m du mur du fond
const PILLAR_WIDTH = 0.16;
const TRIGGER_DEPTH = 0.25; // épaisseur de la zone qui déclenche le passage
const ROOM_SPAWN = 3.2; // où l'on arrive dans une salle, depuis la porte
const HALL_SPAWN = 2.4; // où l'on arrive dans le hall, depuis la porte

export type Side = "N" | "E" | "S" | "W";
export type Vec2 = { x: number; z: number };
export type Box = { minX: number; maxX: number; minZ: number; maxZ: number };
export type Spawn = { x: number; z: number; yaw: number };
/** Une position, et la direction vers laquelle la face avant est tournée. */
export type Pose = { pos: Vec2; facing: Vec2 };

export type ExhibitSlot = {
  exhibition: Exhibition;
  plinth: Box;
  center: Vec2;
  panel: Pose;
  plaque: Pose;
};

export type ConsoleSlot = { box: Box; center: Vec2; screen: Pose };

export type DoorLayout = {
  room: Room;
  origin: Vec2;
  dir: Vec2;
  trigger: Box;
  pillars: Box[];
  beam: Box;
  veil: Vec2;
  hallLabel: Pose;
  roomLabel: Pose;
  roomSpawn: Spawn;
  hallSpawn: Spawn;
};

export type RoomLayout = {
  room: Room;
  depth: number;
  floor: Box;
  strip: Box;
  walls: Box[];
  light: Vec2;
  slots: ExhibitSlot[];
  console: ConsoleSlot | null;
  door: DoorLayout;
};

export type MuseumLayout = {
  start: Spawn;
  hallFloor: Box;
  hallWalls: Box[];
  hallPedestal: Box;
  rooms: RoomLayout[];
  doors: DoorLayout[];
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
  const u = side * SLOT_OFFSET;
  const v = SLOT_START + Math.floor(index / 2) * SLOT_STEP;
  const inward = { x: -side * frame.lat.x, z: -side * frame.lat.z }; // vers l'allée centrale
  return {
    exhibition,
    plinth: boxOf(
      frame,
      u - PLINTH.width / 2,
      u + PLINTH.width / 2,
      v - PLINTH.depth / 2,
      v + PLINTH.depth / 2,
    ),
    center: at(frame, u, v),
    panel: { pos: at(frame, u + side * PANEL_INSET, v), facing: inward },
    plaque: { pos: at(frame, u - side * (PLINTH.width / 2 + PLAQUE_GAP), v), facing: inward },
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
    floor: boxOf(frame, -ROOM_HALF_WIDTH + WALL_T / 2, ROOM_HALF_WIDTH - WALL_T / 2, 0, depth),
    strip: boxOf(frame, -0.4, 0.4, 0, depth),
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
      trigger: boxOf(frame, -DOOR_HALF + 0.2, DOOR_HALF - 0.2, -TRIGGER_DEPTH, TRIGGER_DEPTH),
      pillars: [
        boxOf(frame, DOOR_HALF - PILLAR_WIDTH, DOOR_HALF, -WALL_T / 2, WALL_T / 2),
        boxOf(frame, -DOOR_HALF, -DOOR_HALF + PILLAR_WIDTH, -WALL_T / 2, WALL_T / 2),
      ],
      beam: boxOf(frame, -DOOR_HALF, DOOR_HALF, -WALL_T / 2, WALL_T / 2),
      veil: at(frame, 0, 0),
      hallLabel: { pos: at(frame, 0, -0.3), facing: opposite(frame.dir) },
      roomLabel: { pos: at(frame, 0, 0.3), facing: frame.dir },
      roomSpawn: { ...at(frame, 0, ROOM_SPAWN), yaw: lookYaw(frame.dir) },
      hallSpawn: { ...at(frame, 0, -HALL_SPAWN), yaw: lookYaw(opposite(frame.dir)) },
    },
  };
}

function buildLayout(): MuseumLayout {
  const rooms = getRooms();
  if (rooms.length > SIDES.length) {
    throw new Error(`Le plan du musée prévoit ${SIDES.length} salles au plus.`);
  }

  const hallPedestal: Box = { minX: -1.2, maxX: 1.2, minZ: -1.2, maxZ: 1.2 };
  const hallWalls: Box[] = [];
  const roomLayouts: RoomLayout[] = [];

  SIDES.forEach((side, index) => {
    const frame = FRAMES[side];
    const room = rooms[index];
    if (!room) {
      hallWalls.push(boxOf(frame, -HALL_HALF - WALL_T / 2, HALL_HALF + WALL_T / 2, -WALL_T / 2, WALL_T / 2));
      return;
    }
    // Mur du hall, percé d'une porte de 3,2 m au centre.
    hallWalls.push(
      boxOf(frame, -HALL_HALF - WALL_T / 2, -DOOR_HALF, -WALL_T / 2, WALL_T / 2),
      boxOf(frame, DOOR_HALF, HALL_HALF + WALL_T / 2, -WALL_T / 2, WALL_T / 2),
    );
    roomLayouts.push(buildRoom(room, frame));
  });

  const colliders: Box[] = [...hallWalls, hallPedestal];
  for (const layout of roomLayouts) {
    colliders.push(...layout.walls, ...layout.door.pillars, ...layout.slots.map((s) => s.plinth));
    if (layout.console) colliders.push(layout.console.box);
  }

  return {
    start: { x: 0, z: HALL_HALF - 3.5, yaw: lookYaw({ x: 0, z: -1 }) },
    hallFloor: { minX: -HALL_HALF, maxX: HALL_HALF, minZ: -HALL_HALF, maxZ: HALL_HALF },
    hallWalls,
    hallPedestal,
    rooms: roomLayouts,
    doors: roomLayouts.map((layout) => layout.door),
    colliders,
  };
}

export const museumLayout: MuseumLayout = buildLayout();
