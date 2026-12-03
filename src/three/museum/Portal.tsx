"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { DoubleSide, type MeshBasicMaterial } from "three";
import { DOOR_HALF, PILLAR_HEIGHT, faceYaw, type DoorLayout } from "./layout";
import { Block } from "./Block";
import { Plaque } from "./Plaque";
import { useMuseumRuntime } from "./runtime";

const VEIL_BASE = 0.12;
const VEIL_SWING = 0.05;

/**
 * Porte entre le hall et une salle : arche colorée au domaine, voile qui
 * respire, et deux plaques (le nom de la salle côté hall, « Retour au hall »
 * côté salle). Le passage lui-même est géré par le Player.
 */
export function Portal({ door }: { door: DoorLayout }) {
  const { room } = door;
  const { reduceMotion } = useMuseumRuntime();
  const veil = useRef<MeshBasicMaterial>(null);

  useFrame(() => {
    if (!veil.current) return;
    const t = performance.now() / 1000;
    veil.current.opacity = reduceMotion ? VEIL_BASE : VEIL_BASE + VEIL_SWING * Math.sin(t * 2.2);
  });

  return (
    <group>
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
      <mesh position={[door.veil.x, PILLAR_HEIGHT / 2, door.veil.z]} rotation={[0, faceYaw(door.dir), 0]}>
        <planeGeometry args={[DOOR_HALF * 2, PILLAR_HEIGHT]} />
        <meshBasicMaterial
          ref={veil}
          color={room.color}
          transparent
          opacity={VEIL_BASE}
          depthWrite={false}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>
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
