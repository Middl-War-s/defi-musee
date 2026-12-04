"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { OCULUS_HALF, WALL_H, museumLayout, type Box } from "./layout";
import { Bench, Block, Wall } from "./Block";
import { GALLERY } from "./gallery";
import { SurfaceBlock } from "./surfaces";
import { useMuseumRuntime } from "./runtime";
import { palette } from "./theme";

/** Plafond du hall, percé au centre d'un oculus carré qui ouvre sur le ciel. */
function ceilingAround(floor: Box): Box[] {
  const o = OCULUS_HALF;
  return [
    { ...floor, maxZ: -o },
    { ...floor, minZ: o },
    { minX: floor.minX, maxX: -o, minZ: -o, maxZ: o },
    { minX: o, maxX: floor.maxX, minZ: -o, maxZ: o },
  ];
}

/** Cadre mouluré de l'oculus, sous le plafond. */
const OCULUS_RIM: Box[] = [
  { minX: -OCULUS_HALF - 0.12, maxX: OCULUS_HALF + 0.12, minZ: -OCULUS_HALF - 0.12, maxZ: -OCULUS_HALF },
  { minX: -OCULUS_HALF - 0.12, maxX: OCULUS_HALF + 0.12, minZ: OCULUS_HALF, maxZ: OCULUS_HALF + 0.12 },
  { minX: -OCULUS_HALF - 0.12, maxX: -OCULUS_HALF, minZ: -OCULUS_HALF, maxZ: OCULUS_HALF },
  { minX: OCULUS_HALF, maxX: OCULUS_HALF + 0.12, minZ: -OCULUS_HALF, maxZ: OCULUS_HALF },
];

/**
 * Le hall : sol de marbre, murs de plâtre clair percés des portes, plafond à
 * oculus, deux bancs, et au centre la Terre en rotation sur son socle.
 */
export function Hall() {
  const { reduceMotion } = useMuseumRuntime();
  const colors = palette();
  const orb = useRef<Group>(null);

  useFrame((_, delta) => {
    if (orb.current && !reduceMotion) orb.current.rotation.y += delta * 0.15;
  });

  return (
    <group>
      <SurfaceBlock box={museumLayout.hallFloor} y1={0.02} surface="marble" />
      <SurfaceBlock box={museumLayout.hallPedestal} y1={0.6} surface="marble" castShadow />
      {ceilingAround(museumLayout.hallFloor).map((box, index) => (
        <SurfaceBlock key={index} box={box} y0={WALL_H} y1={WALL_H + 0.1} surface="ceiling" />
      ))}
      {OCULUS_RIM.map((box, index) => (
        <Block key={index} box={box} y0={WALL_H - 0.12} y1={WALL_H} color={GALLERY.molding} roughness={0.7} />
      ))}
      {museumLayout.hallBenches.map((box, index) => (
        <Bench key={index} box={box} />
      ))}
      <group ref={orb} position={[0, 2.1, 0]}>
        <mesh>
          <icosahedronGeometry args={[0.95, 2]} />
          <meshBasicMaterial
            color={colors.accent2}
            wireframe
            transparent
            opacity={0.6}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.88, 40, 24]} />
          <meshStandardMaterial
            color={colors.surface}
            roughness={0.6}
            emissive={colors.accent2}
            emissiveIntensity={0.15}
          />
        </mesh>
      </group>
      <pointLight position={[0, 2.1, 0]} color={colors.accent2} intensity={9} distance={18} decay={2} />
      {museumLayout.hallWalls.map((box, index) => (
        <Wall key={index} box={box} surface="hallWall" />
      ))}
    </group>
  );
}
