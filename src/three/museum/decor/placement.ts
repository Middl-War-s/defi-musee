import { WALL_H, WALL_T, faceYaw, type Box, type RoomLayout, type Vec2 } from "../layout";

/*
 * Placement du décor d'une salle, sans three (calcul pur).
 *
 * La visite ne se fait pas en marchant : la caméra glisse en ligne droite d'un
 * point de vue à l'autre, au milieu de la salle (à 1,1 m du mur au plus près).
 * Le décor se range donc contre les murs, dans les espaces laissés libres entre
 * les œuvres, et contre le mur du fond de part et d'autre de la borne de quiz.
 * Tout est calculé à partir des œuvres réellement accrochées : une salle plus
 * longue reçoit plus de place, sans liste écrite à la main.
 *
 * Repère d'une salle : u le long de la largeur (positif à droite en entrant),
 * v vers le fond (0 à la porte).
 */

/**
 * wall : contre un mur latéral, entre les œuvres. back : contre le mur du fond.
 * backTop : en hauteur, au centre du mur du fond. aerial : suspendu au-dessus
 * de l'allée, plus haut que les murs (sous une voûte), hors de toute vue.
 */
export type DecorZone = "wall" | "back" | "backTop" | "aerial";

export type DecorFootprint = {
  zone: DecorZone;
  /** Largeur le long du mur (m). */
  width: number;
  /** Profondeur depuis le mur (m). */
  depth: number;
};

export type DecorPlacement = {
  /** Centre de l'objet, au sol, contre le mur. */
  x: number;
  z: number;
  /** Rotation Y : la face avant (+Z local) regarde la salle. */
  yaw: number;
  /** Emprise au sol, pour les vérifications (null : objet suspendu). */
  box: Box | null;
};

/** Distance de la face intérieure des murs à l'axe. */
export const ROOM_FACE = 4.5 - WALL_T / 2;
/** Demi-largeur réservée autour de chaque œuvre (cadre 0,8 m + marge). */
const SLOT_CLEAR = 0.95;
/** Couloir où passe la caméra : |u| < LANE (points de vue rapprochés à 1,1 m du mur). */
const LANE = ROOM_FACE - 0.75;
/** Profondeur maximale d'un objet posé contre un mur latéral. */
const MAX_WALL_DEPTH = ROOM_FACE - LANE;
/** Coin du fond laissé au mur du fond. */
const BACK_CORNER = 1.1;
/** Marge autour de la borne de quiz, sur le mur du fond. */
const CONSOLE_CLEAR = 1.35;
const GAP_MARGIN = 0.15;

type Interval = { from: number; to: number };
export type Frame = { origin: Vec2; dir: Vec2; lat: Vec2 };

export function frameOf(layout: RoomLayout): Frame {
  const { origin, dir } = layout.door;
  return { origin, dir, lat: { x: -dir.z, z: dir.x } };
}

export function at(frame: Frame, u: number, v: number): Vec2 {
  return {
    x: frame.origin.x + frame.lat.x * u + frame.dir.x * v,
    z: frame.origin.z + frame.lat.z * u + frame.dir.z * v,
  };
}

function toLocal(frame: Frame, p: Vec2): { u: number; v: number } {
  const dx = p.x - frame.origin.x;
  const dz = p.z - frame.origin.z;
  return { u: dx * frame.lat.x + dz * frame.lat.z, v: dx * frame.dir.x + dz * frame.dir.z };
}

export function boxOf(frame: Frame, u0: number, u1: number, v0: number, v1: number): Box {
  const corners = [at(frame, u0, v0), at(frame, u1, v0), at(frame, u0, v1), at(frame, u1, v1)];
  return {
    minX: Math.min(...corners.map((c) => c.x)),
    maxX: Math.max(...corners.map((c) => c.x)),
    minZ: Math.min(...corners.map((c) => c.z)),
    maxZ: Math.max(...corners.map((c) => c.z)),
  };
}

/** Retire `cut` de la liste d'intervalles libres. */
function subtract(free: Interval[], cut: Interval): Interval[] {
  return free.flatMap((gap) => {
    if (cut.to <= gap.from || cut.from >= gap.to) return [gap];
    const parts: Interval[] = [];
    if (cut.from > gap.from) parts.push({ from: gap.from, to: cut.from });
    if (cut.to < gap.to) parts.push({ from: cut.to, to: gap.to });
    return parts;
  });
}

type Gap = Interval & { wall: "left" | "right" | "back" };

/** Espaces libres le long des murs de la salle, d'après les œuvres et la borne. */
function freeGaps(layout: RoomLayout): Gap[] {
  const frame = frameOf(layout);
  const backFace = layout.depth - WALL_T / 2;
  const sideEnd = backFace - BACK_CORNER;
  let left: Interval[] = [{ from: GAP_MARGIN, to: sideEnd }];
  let right: Interval[] = [{ from: GAP_MARGIN, to: sideEnd }];

  for (const slot of layout.slots) {
    const { u, v } = toLocal(frame, slot.panel.pos);
    const cut = { from: v - SLOT_CLEAR, to: v + SLOT_CLEAR };
    if (u < 0) left = subtract(left, cut);
    else right = subtract(right, cut);
  }

  let back: Interval[] = [{ from: -ROOM_FACE + GAP_MARGIN, to: ROOM_FACE - GAP_MARGIN }];
  if (layout.console) back = subtract(back, { from: -CONSOLE_CLEAR, to: CONSOLE_CLEAR });

  return [
    ...left.map((gap) => ({ ...gap, wall: "left" as const })),
    ...right.map((gap) => ({ ...gap, wall: "right" as const })),
    ...back.map((gap) => ({ ...gap, wall: "back" as const })),
  ];
}

/**
 * Place les objets dans les espaces libres, le plus grand d'abord, pour les
 * répartir. Un objet qui ne trouve pas de place est simplement omis (null).
 */
export function placeDecor(layout: RoomLayout, items: DecorFootprint[]): (DecorPlacement | null)[] {
  const frame = frameOf(layout);
  const backFace = layout.depth - WALL_T / 2;
  let gaps = freeGaps(layout);
  const result: (DecorPlacement | null)[] = items.map(() => null);

  // Les plus larges d'abord : ils ont besoin des grands espaces.
  const order = items.map((item, index) => ({ item, index })).sort((a, b) => b.item.width - a.item.width);

  for (const { item, index } of order) {
    if (item.zone === "aerial") {
      // Au milieu de l'allée, au-dessus des murs : aucune vue ne passe par là.
      const pos = at(frame, 0, layout.depth / 2);
      result[index] = { x: pos.x, z: pos.z, yaw: faceYaw(frame.dir), box: null };
      continue;
    }
    if (item.zone === "backTop") {
      // Au-dessus de la borne de quiz, au centre du mur du fond.
      const v = backFace - item.depth / 2;
      const pos = at(frame, 0, v);
      result[index] = {
        x: pos.x,
        z: pos.z,
        yaw: faceYaw({ x: -frame.dir.x, z: -frame.dir.z }),
        box: boxOf(frame, -item.width / 2, item.width / 2, backFace - item.depth, backFace),
      };
      continue;
    }

    const wanted = item.zone === "back" ? ["back"] : ["left", "right"];
    if (item.zone === "wall" && item.depth > MAX_WALL_DEPTH) continue;
    const candidates = gaps
      .filter((gap) => wanted.includes(gap.wall) && gap.to - gap.from >= item.width + 2 * GAP_MARGIN)
      .sort((a, b) => b.to - b.from - (a.to - a.from));
    const gap = candidates[0];
    if (!gap) continue;

    const mid = (gap.from + gap.to) / 2;
    const span = { from: mid - item.width / 2, to: mid + item.width / 2 };
    gaps = gaps.flatMap((g) =>
      g === gap ? subtract([g], span).map((part) => ({ ...part, wall: g.wall })) : [g],
    );

    if (gap.wall === "back") {
      const pos = at(frame, mid, backFace - item.depth / 2);
      result[index] = {
        x: pos.x,
        z: pos.z,
        yaw: faceYaw({ x: -frame.dir.x, z: -frame.dir.z }),
        box: boxOf(frame, span.from, span.to, backFace - item.depth, backFace),
      };
    } else {
      const side = gap.wall === "left" ? -1 : 1;
      const u = side * (ROOM_FACE - item.depth / 2);
      const pos = at(frame, u, mid);
      const inward = { x: -side * frame.lat.x, z: -side * frame.lat.z };
      const u0 = side * ROOM_FACE;
      const u1 = side * (ROOM_FACE - item.depth);
      result[index] = {
        x: pos.x,
        z: pos.z,
        yaw: faceYaw(inward),
        box: boxOf(frame, Math.min(u0, u1), Math.max(u0, u1), span.from, span.to),
      };
    }
  }

  if (process.env.NODE_ENV !== "production") checkClearance(layout, result);
  return result;
}

const overlaps = (a: Box, b: Box) =>
  a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;

/**
 * Vérifie (en développement) qu'aucun objet n'empiète sur le couloir de la
 * caméra, sur une œuvre et son cartel, sur la borne de quiz ou sur le guide.
 */
function checkClearance(layout: RoomLayout, placements: (DecorPlacement | null)[]): void {
  const frame = frameOf(layout);
  const backFace = layout.depth - WALL_T / 2;
  const keepClear: { label: string; box: Box }[] = [
    // Couloir central, jusqu'aux points de vue de la borne de quiz.
    { label: "couloir de visite", box: boxOf(frame, -LANE, LANE, 0, backFace - 0.9) },
    ...layout.slots.map((slot) => {
      const { u, v } = toLocal(frame, slot.panel.pos);
      const side = Math.sign(u);
      return {
        label: `œuvre « ${slot.exhibition.title} »`,
        box: boxOf(frame, Math.min(u, side * LANE), Math.max(u, side * LANE), v - 0.85, v + 0.85),
      };
    }),
  ];
  if (layout.console) keepClear.push({ label: "borne de quiz", box: layout.console.box });
  const guide = layout.guide.pos;
  keepClear.push({
    label: "guide",
    box: { minX: guide.x - 0.5, maxX: guide.x + 0.5, minZ: guide.z - 0.5, maxZ: guide.z + 0.5 },
  });

  for (const placement of placements) {
    if (!placement?.box) continue;
    for (const zone of keepClear) {
      if (overlaps(placement.box, zone.box)) {
        console.warn(`Décor de la salle ${layout.room.id} : empiète sur ${zone.label}.`);
      }
    }
  }
}

/** Hauteur sous plafond, pour le décor accroché en haut. */
export const CEILING_Y = WALL_H;
