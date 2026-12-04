"use client";

import { useEffect, useRef } from "react";
import type { Group } from "three";
import { DOOR_HALF, PILLAR_HEIGHT, WALL_H, faceYaw, type DoorLayout } from "./layout";
import { Block, grow } from "./Block";
import { FocusFrame } from "./FocusFrame";
import { GALLERY } from "./gallery";
import { Plaque } from "./Plaque";
import { registerTarget } from "./runtime";
import { SurfaceBlock } from "./surfaces";
import { tour } from "./tour";

const BEAM_HEIGHT = 0.22;
const CASING = 0.03; // le chambranle dépasse de 3 cm de chaque face du mur

/**
 * Porte entre le hall et une salle : un chambranle de bois, un linteau de
 * plâtre au-dessus, et un filet lumineux à la couleur du domaine sous le
 * linteau (la seule touche de couleur de la porte). Deux plaques : le nom de
 * la salle côté hall, « Retour au hall » côté salle. On la franchit en marchant.
 */
export function Portal({ door }: { door: DoorLayout }) {
  const { room } = door;
  const root = useRef<Group>(null);

  useEffect(
    () =>
      registerTarget(root.current, {
        id: `door:${room.id}`,
        label: `Salle ${room.name}`,
        kind: "door",
        stopId: `stop:door:${room.id}`,
        activate: () => tour.passDoor(room.id),
      }),
    [room.id, room.name],
  );

  const top = PILLAR_HEIGHT + BEAM_HEIGHT;
  return (
    <group ref={root}>
      {door.pillars.map((box, index) => (
        <Block key={index} box={grow(box, CASING)} y1={top} color={GALLERY.frame} roughness={0.5} castShadow />
      ))}
      <Block box={grow(door.beam, CASING)} y0={PILLAR_HEIGHT} y1={top} color={GALLERY.frame} roughness={0.5} />
      <Block
        box={grow(door.beam, CASING + 0.004)}
        y0={PILLAR_HEIGHT - 0.035}
        y1={PILLAR_HEIGHT}
        color={room.color}
        emissive={room.color}
        emissiveIntensity={1.1}
        roughness={0.5}
      />
      {/* Linteau : le mur continue au-dessus de la porte, corniche comprise. */}
      <SurfaceBlock box={door.beam} y0={top} y1={WALL_H} surface="hallWall" />
      <Block box={grow(door.beam, 0.05)} y0={WALL_H - 0.16} y1={WALL_H} color={GALLERY.molding} roughness={0.7} />
      <FocusFrame
        id={`door:${room.id}`}
        x={door.origin.x}
        y={PILLAR_HEIGHT / 2}
        z={door.origin.z}
        yaw={faceYaw(door.dir)}
        width={DOOR_HALF * 2}
        height={PILLAR_HEIGHT}
      />
      <Plaque
        kicker="Salle"
        title={room.name}
        accent={room.color}
        x={door.hallLabel.pos.x}
        y={3.75}
        z={door.hallLabel.pos.z}
        yaw={faceYaw(door.hallLabel.facing)}
        width={1.8}
        height={0.42}
      />
      <Plaque
        kicker="Sortie"
        title="Retour au hall"
        accent={room.color}
        x={door.roomLabel.pos.x}
        y={3.75}
        z={door.roomLabel.pos.z}
        yaw={faceYaw(door.roomLabel.facing)}
        width={1.8}
        height={0.42}
      />
    </group>
  );
}
