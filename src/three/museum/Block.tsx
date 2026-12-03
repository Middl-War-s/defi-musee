"use client";

import { WALL_H, type Box } from "./layout";

type Props = {
  box: Box;
  y0?: number;
  y1?: number;
  color: string;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
};

/**
 * Mur : le pavé, plus une fine bande lumineuse en haut (la couleur du domaine
 * dans une salle) pour que l'architecture se lise dans la pénombre.
 */
export function Wall({ box, color, trim }: { box: Box; color: string; trim?: string }) {
  return (
    <>
      <Block box={box} color={color} />
      {trim && (
        <Block box={box} y0={WALL_H - 0.06} y1={WALL_H} color={trim} emissive={trim} emissiveIntensity={0.35} roughness={0.5} />
      )}
    </>
  );
}

/** Pavé posé sur le plan : murs, socles, piliers, sols. */
export function Block({
  box,
  y0 = 0,
  y1 = WALL_H,
  color,
  roughness = 0.9,
  emissive = "#000000",
  emissiveIntensity = 0,
}: Props) {
  return (
    <mesh position={[(box.minX + box.maxX) / 2, (y0 + y1) / 2, (box.minZ + box.maxZ) / 2]}>
      <boxGeometry args={[box.maxX - box.minX, y1 - y0, box.maxZ - box.minZ]} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
}
