import * as THREE from "three";
import { getExhibitionKind } from "@/src/data";
import { PANEL, SPOT_FROM_WALL, SPOT_HEIGHT, type Pose, type RoomLayout } from "./layout";
import { GALLERY } from "./gallery";

/**
 * Spots de plafond d'une salle : un par œuvre, un pour la borne de quiz.
 * Les luminaires visibles (Room) et les lumières (Lighting) partagent ces
 * positions : chaque faisceau part bien d'un spot accroché au rail.
 */
export type Aim = {
  id: string;
  from: THREE.Vector3;
  to: THREE.Vector3;
  /** Couleur de la lumière : plus froide pour une projection (avenir imaginé). */
  color: string;
};

function aimAt(id: string, pose: Pose, y: number, color: string): Aim {
  const { pos, facing } = pose;
  return {
    id,
    from: new THREE.Vector3(pos.x + facing.x * SPOT_FROM_WALL, SPOT_HEIGHT, pos.z + facing.z * SPOT_FROM_WALL),
    to: new THREE.Vector3(pos.x, y, pos.z),
    color,
  };
}

export function aimsOf(layout: RoomLayout): Aim[] {
  const aims = layout.slots.map((slot) =>
    aimAt(
      slot.exhibition.id,
      slot.panel,
      PANEL.y,
      getExhibitionKind(slot.exhibition) === "projection" ? GALLERY.projectionLight : GALLERY.light,
    ),
  );
  if (layout.console) aims.push(aimAt(`quiz:${layout.room.id}`, layout.console.screen, 1.3, GALLERY.light));
  return aims;
}
