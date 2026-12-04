"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { museumLayout } from "./layout";
import { Block, Wall } from "./Block";
import { useMuseumRuntime } from "./runtime";
import { palette } from "./theme";

/** Le hall : sol, socle central, la Terre en rotation, et les murs percés de portes. */
export function Hall() {
  const { reduceMotion } = useMuseumRuntime();
  const colors = palette();
  const orb = useRef<Group>(null);

  useFrame((_, delta) => {
    if (orb.current && !reduceMotion) orb.current.rotation.y += delta * 0.15;
  });

  return (
    <group>
      {/* Pierre polie : le hall reflète la Terre et les portes. */}
      <Block box={museumLayout.hallFloor} y1={0.02} color={colors.surface} roughness={0.32} />
      <Block box={museumLayout.hallPedestal} y1={0.6} color={colors.surface} roughness={0.5} castShadow />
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
        <Wall key={index} box={box} color={colors.surface} trim={colors.muted} />
      ))}
    </group>
  );
}
