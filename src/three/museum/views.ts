import { PANEL, lookYaw, museumLayout, type RoomLayout, type Vec2 } from "./layout";

/*
 * Points de vue et cibles du musée. On s'y déplace librement ; les points de
 * vue servent de destinations (clic sur une œuvre, Tab, visite guidée) et les
 * cibles sont ce qu'on peut viser, focuser au clavier et ouvrir.
 * Ce module ne fait que du calcul, à partir du plan (layout.ts).
 */

export const HALL_ID = "hall";
export const HALL_OVERVIEW_ID = "stop:hall";

/** Identifiant de la cible « guide » d'une salle (voir Guide.tsx). */
export const guideTargetId = (roomId: string): string => `guide:${roomId}`;
/** Point de vue de l'entrée d'une salle : d'où le guide se voit. */
export const entryStopId = (roomId: string): string => `stop:entry:${roomId}`;
/** Point de vue d'une œuvre, et point de vue de la porte d'une salle (dans le hall). */
export const exhibitStopId = (exhibitionId: string): string => `stop:${exhibitionId}`;
export const doorStopId = (roomId: string): string => `stop:door:${roomId}`;

const HALL_VIEW_Z = 5; // point de vue du hall, au sud, face à la Terre
const DOOR_VIEW_DISTANCE = 5.5; // à 5,5 m de la porte, dans le hall
const ENTRY_DISTANCE = 2.5; // à 2,5 m de la porte, à l'entrée de la salle
const EXHIBIT_FAR = 2.6; // une œuvre vue de loin…
const EXHIBIT_NEAR = 1.1; // …et de près, après « Avancer »
const CONSOLE_DISTANCE = 1.2; // la borne de quiz se regarde de face

export type Viewpoint = { x: number; z: number; yaw: number };

export type StopKind = "overview" | "door" | "entry" | "exhibit" | "quiz";

export type Stop = {
  id: string;
  spaceId: string;
  kind: StopKind;
  /** Nom de la cible visée (salle, œuvre, quiz, guide). */
  label: string;
  /** Identifiant de la cible visée (voir runtime.ts), ou null. */
  focus: string | null;
  /** Point de vue de base. */
  eye: Viewpoint;
  /** Point de vue rapproché (œuvres seulement). */
  near: Viewpoint | null;
  /** Porte : l'entrée de la salle. Entrée : la porte qui y mène. */
  link: string | null;
};

export type Space = {
  id: string;
  title: string;
  stops: Stop[];
};

const shift = (point: Vec2, dir: Vec2, distance: number): Vec2 => ({
  x: point.x + dir.x * distance,
  z: point.z + dir.z * distance,
});

const opposite = (d: Vec2): Vec2 => ({ x: -d.x, z: -d.z });

const viewAt = (point: Vec2, yaw: number): Viewpoint => ({ x: point.x, z: point.z, yaw });

function roomSpace(layout: RoomLayout): Space {
  const { room, door, slots, console: station } = layout;
  const entryId = entryStopId(room.id);
  const doorId = `stop:door:${room.id}`;

  const stops: Stop[] = [
    {
      id: entryId,
      spaceId: room.id,
      kind: "entry",
      // Le guide de la salle se vise depuis l'entrée : Tab, puis Entrée, l'ouvrent.
      label: room.guideName,
      focus: guideTargetId(room.id),
      eye: viewAt(shift(door.origin, door.dir, ENTRY_DISTANCE), lookYaw(door.dir)),
      near: null,
      link: doorId,
    },
  ];

  const exhibitStop = (slot: RoomLayout["slots"][number]): Stop => {
    const inward = slot.panel.facing;
    const yaw = lookYaw(opposite(inward)); // on regarde le panneau, donc le mur
    return {
      id: `stop:${slot.exhibition.id}`,
      spaceId: room.id,
      kind: "exhibit",
      label: slot.exhibition.title,
      focus: slot.exhibition.id,
      eye: viewAt(shift(slot.panel.pos, inward, EXHIBIT_FAR), yaw),
      near: viewAt(shift(slot.panel.pos, inward, EXHIBIT_NEAR), yaw),
      link: null,
    };
  };

  // Ordre de visite : « suivant » (flèche droite) tourne toujours vers la
  // droite. Les œuvres alternent mur gauche / mur droit (layout.ts) ; on fait
  // donc le tour de la salle : mur gauche de l'entrée vers le fond, borne de
  // quiz au fond, puis mur droit du fond vers l'entrée. L'entrée reste hors
  // de cette boucle (voir tour.step).
  const leftWall = slots.filter((_, index) => index % 2 === 0);
  const rightWall = slots.filter((_, index) => index % 2 === 1).reverse();

  stops.push(...leftWall.map(exhibitStop));

  if (station) {
    stops.push({
      id: `stop:quiz:${room.id}`,
      spaceId: room.id,
      kind: "quiz",
      label: `Quiz · ${room.name}`,
      focus: `quiz:${room.id}`,
      eye: viewAt(shift(station.screen.pos, station.screen.facing, CONSOLE_DISTANCE), lookYaw(door.dir)),
      near: null,
      link: null,
    });
  }

  stops.push(...rightWall.map(exhibitStop));

  return { id: room.id, title: `Salle ${room.name}`, stops };
}

function hallSpace(): Space {
  const overview: Stop = {
    id: HALL_OVERVIEW_ID,
    spaceId: HALL_ID,
    kind: "overview",
    label: "Hall du musée",
    focus: null,
    eye: viewAt({ x: 0, z: HALL_VIEW_Z }, lookYaw({ x: 0, z: -1 })),
    near: null,
    link: null,
  };

  const doors = museumLayout.doors.map((door): Stop => {
    const roomId = door.room.id;
    return {
      id: doorStopId(roomId),
      spaceId: HALL_ID,
      kind: "door",
      label: `Salle ${door.room.name}`,
      focus: `door:${roomId}`,
      eye: viewAt(shift(door.origin, door.dir, -DOOR_VIEW_DISTANCE), lookYaw(door.dir)),
      near: null,
      link: `stop:entry:${roomId}`,
    };
  });

  return { id: HALL_ID, title: "Hall du musée", stops: [overview, ...doors] };
}

/** Tous les espaces : le hall en premier, puis une salle par porte. */
const roomSpaces = museumLayout.rooms.map(roomSpace);
export const museumSpaces: Space[] = [hallSpace(), ...roomSpaces];

const stopIndex = new Map<string, { space: Space; index: number }>();
for (const space of museumSpaces) {
  space.stops.forEach((stop, index) => stopIndex.set(stop.id, { space, index }));
}

/** Un point de vue par identifiant, avec son espace et sa position dans l'espace. */
export function findStop(id: string): { space: Space; index: number; stop: Stop } | null {
  const found = stopIndex.get(id);
  if (!found) return null;
  return { ...found, stop: found.space.stops[found.index] };
}

export function spaceOf(id: string): Space | undefined {
  return museumSpaces.find((space) => space.id === id);
}

// ── Cibles ─────────────────────────────────────────────────────────

export type FocusKind = "exhibit" | "quiz" | "door" | "guide";

/** Ce qu'on peut viser dans un espace : son centre, et le point de vue d'où on le regarde. */
export type FocusTarget = {
  id: string;
  kind: FocusKind;
  label: string;
  point: { x: number; y: number; z: number };
  stopId: string;
};

const DOOR_TARGET_Y = 1.5;
const QUIZ_TARGET_Y = 1.5;
const GUIDE_TARGET_Y = 1.4;

function roomTargets(layout: RoomLayout): FocusTarget[] {
  const { room, door } = layout;
  const space = spaceOf(room.id);
  const targets: FocusTarget[] = [];
  // Même ordre que les points de vue : guide, mur gauche, borne de quiz, mur droit.
  for (const stop of space?.stops ?? []) {
    if (stop.kind === "entry" && stop.focus) {
      targets.push({
        id: stop.focus,
        kind: "guide",
        label: stop.label,
        point: { x: layout.guide.pos.x, y: GUIDE_TARGET_Y, z: layout.guide.pos.z },
        stopId: stop.id,
      });
    } else if (stop.kind === "exhibit" && stop.focus) {
      const slot = layout.slots.find((item) => item.exhibition.id === stop.focus);
      if (!slot) continue;
      targets.push({
        id: stop.focus,
        kind: "exhibit",
        label: stop.label,
        point: { x: slot.panel.pos.x, y: PANEL.y, z: slot.panel.pos.z },
        stopId: stop.id,
      });
    } else if (stop.kind === "quiz" && stop.focus && layout.console) {
      const screen = layout.console.screen.pos;
      targets.push({
        id: stop.focus,
        kind: "quiz",
        label: stop.label,
        point: { x: screen.x, y: QUIZ_TARGET_Y, z: screen.z },
        stopId: stop.id,
      });
    }
  }
  targets.push({
    id: `door:${room.id}`,
    kind: "door",
    label: "Hall du musée",
    point: { x: door.origin.x, y: DOOR_TARGET_Y, z: door.origin.z },
    stopId: `stop:entry:${room.id}`,
  });
  return targets;
}

function hallTargets(): FocusTarget[] {
  return museumLayout.doors.map((door) => ({
    id: `door:${door.room.id}`,
    kind: "door",
    label: `Salle ${door.room.name}`,
    point: { x: door.origin.x, y: DOOR_TARGET_Y, z: door.origin.z },
    stopId: `stop:door:${door.room.id}`,
  }));
}

const targetsBySpace = new Map<string, FocusTarget[]>([
  [HALL_ID, hallTargets()],
  ...museumLayout.rooms.map((layout): [string, FocusTarget[]] => [layout.room.id, roomTargets(layout)]),
]);

/** Les cibles d'un espace, dans l'ordre de Tab. */
export function targetsOf(spaceId: string): FocusTarget[] {
  return targetsBySpace.get(spaceId) ?? [];
}

/** Points de passage d'une porte : côté hall et côté salle, à `distance` m du seuil. */
export function doorSides(roomId: string, distance = 1.8): { hall: Vec2; room: Vec2 } | null {
  const door = museumLayout.doors.find((item) => item.room.id === roomId);
  if (!door) return null;
  return {
    hall: shift(door.origin, door.dir, -distance),
    room: shift(door.origin, door.dir, distance),
  };
}
