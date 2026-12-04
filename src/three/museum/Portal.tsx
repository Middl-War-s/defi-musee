"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { DoubleSide, type Group, type Mesh, type MeshBasicMaterial } from "three";
import { DOOR_HALF, PILLAR_HEIGHT, faceYaw, type DoorLayout } from "./layout";
import { Block } from "./Block";
import { FocusFrame } from "./FocusFrame";
import { Plaque } from "./Plaque";
import { registerTarget, useMuseumRuntime } from "./runtime";
import { tour } from "./tour";

const VEIL_BASE = 0.12;
const VEIL_SWING = 0.05;

/**
 * Porte entre le hall et une salle : arche colorée, voile qui respire, et deux
 * plaques (le nom de la salle côté hall, « Retour au hall » côté salle). Le
 * voile se retire quand le visiteur approche ; on la franchit en marchant.
 */
export function Portal({ door }: { door: DoorLayout }) {
  const { room } = door;
  const { reduceMotion } = useMuseumRuntime();
  const root = useRef<Group>(null);
  const veilMaterial = useRef<MeshBasicMaterial>(null);
  const veilMesh = useRef<Mesh>(null);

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

  useFrame(() => {
    const open = tour.doorProgress[room.id] ?? 0;
    const t = performance.now() / 1000;
    const breath = reduceMotion ? VEIL_BASE : VEIL_BASE + VEIL_SWING * Math.sin(t * 2.2);
    if (veilMaterial.current) veilMaterial.current.opacity = breath * (1 - open);
    if (veilMesh.current) veilMesh.current.scale.y = Math.max(0.001, 1 - open);
  });

  return (
    <group ref={root}>
      {door.pillars.map((box, index) => (
        <Block
          key={index}
          box={box}
          y1={PILLAR_HEIGHT}
          color={room.color}
          roughness={0.4}
          emissive={room.color}
          emissiveIntensity={0.6}
        />
      ))}
      <Block
        box={door.beam}
        y0={PILLAR_HEIGHT}
        y1={PILLAR_HEIGHT + 0.22}
        color={room.color}
        emissive={room.color}
        emissiveIntensity={0.9}
      />
      <mesh
        ref={veilMesh}
        position={[door.veil.x, PILLAR_HEIGHT / 2, door.veil.z]}
        rotation={[0, faceYaw(door.dir), 0]}
      >
        <planeGeometry args={[DOOR_HALF * 2, PILLAR_HEIGHT]} />
        <meshBasicMaterial
          ref={veilMaterial}
          color={room.color}
          transparent
          opacity={VEIL_BASE}
          depthWrite={false}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>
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
        y={3.65}
        z={door.hallLabel.pos.z}
        yaw={faceYaw(door.hallLabel.facing)}
        width={2.2}
        height={0.5}
      />
      <Plaque
        kicker="Sortie"
        title="Retour au hall"
        accent={room.color}
        x={door.roomLabel.pos.x}
        y={3.65}
        z={door.roomLabel.pos.z}
        yaw={faceYaw(door.roomLabel.facing)}
        width={2.2}
        height={0.5}
      />
    </group>
  );
}
