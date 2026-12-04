"use client";

import { useEffect, useRef } from "react";
import type { Group } from "three";
import { DOOR_HALF, PILLAR_HEIGHT, WALL_H, faceYaw, type DoorLayout } from "./layout";
import { Block } from "./Block";
import { FocusFrame } from "./FocusFrame";
import { Plaque } from "./Plaque";
import { useFinishes } from "./finishes";
import { registerTarget } from "./runtime";
import { Surface } from "./Surface";
import { tour } from "./tour";

const BEAM_TOP = PILLAR_HEIGHT + 0.3;

/**
 * Porte entre le hall et une salle : encadrement de marbre dans l'épaisseur
 * du mur, linteau de plâtre jusqu'en haut du mur, et une bande à la couleur
 * de la salle sous le linteau (la seule touche vive de la porte). Deux
 * plaques : le nom de la salle côté hall, « Retour au hall » côté salle. On la
 * franchit en marchant.
 */
export function Portal({ door }: { door: DoorLayout }) {
  const { room } = door;
  const finishes = useFinishes();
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

  return (
    <group ref={root}>
      {/* Encadrement de marbre, dans l'épaisseur du mur : la couleur reste sur la plaque. */}
      {door.pillars.map((box, index) => (
        <Surface key={index} box={box} y1={PILLAR_HEIGHT} finish="marbre" materials={finishes} />
      ))}
      <Surface box={door.beam} y0={PILLAR_HEIGHT} y1={BEAM_TOP} finish="marbre" materials={finishes} />
      {/* Une seule touche vive : la bande de la salle, juste sous le linteau. */}
      <Block
        box={door.inlay}
        y0={PILLAR_HEIGHT - 0.06}
        y1={PILLAR_HEIGHT}
        color={room.color}
        emissive={room.color}
        emissiveIntensity={0.6}
      />
      {/* Linteau : le mur continue au-dessus de la porte. */}
      <Surface box={door.beam} y0={BEAM_TOP} y1={WALL_H} finish="platre" materials={finishes} />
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
