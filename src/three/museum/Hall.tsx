"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Group } from "three";
import { hallText } from "@/src/data/hall";
import { BENCH_H, COLUMN_R, COUNTER_H, HALL_H, museumLayout, type Box, type Vec2 } from "./layout";
import { Block } from "./Block";
import { Plaque } from "./Plaque";
import { useMuseumRuntime } from "./runtime";
import { palette } from "./theme";

const BENCH_BACK = 0.08;

/** Agrandit un pavé de `d` mètres dans chaque sens : une moulure qui dépasse du mur. */
const grow = (box: Box, d: number): Box => ({
  minX: box.minX - d,
  maxX: box.maxX + d,
  minZ: box.minZ - d,
  maxZ: box.maxZ + d,
});

/**
 * Le hall : sol, plafond, murs percés de baies, plinthe et corniche, colonnes,
 * bancs, comptoir d'accueil, plan des salles, et au centre une sphère suspendue
 * au-dessus d'un socle (la Terre, avec la plaque « 2006 — 2046 »).
 */
export function Hall() {
  const { reduceMotion } = useMuseumRuntime();
  const colors = palette();
  const globe = useRef<Group>(null);

  const columnShaft = useMemo(
    () => new THREE.CylinderGeometry(COLUMN_R, COLUMN_R * 1.08, HALL_H, 28),
    [],
  );
  useEffect(() => () => columnShaft.dispose(), [columnShaft]);

  useFrame((_, delta) => {
    if (globe.current && !reduceMotion) globe.current.rotation.y += delta * 0.15;
  });

  return (
    <group>
      <Block box={museumLayout.hallFloor} y1={0.02} color={colors.surface} roughness={0.95} />
      <Block box={museumLayout.hallFloor} y0={HALL_H} y1={HALL_H + 0.05} color={colors.bg} roughness={0.9} />

      {museumLayout.hallWalls.map((box, index) => (
        <group key={index}>
          <Block box={box} y1={HALL_H} color={colors.surface} roughness={0.9} />
          <Block box={grow(box, 0.06)} y1={0.16} color={colors.muted} roughness={0.8} />
          <Block box={grow(box, 0.08)} y0={HALL_H - 0.35} y1={HALL_H} color={colors.muted} roughness={0.6} />
        </group>
      ))}

      {/* Plan des salles, sur le mur Nord, entre les deux baies. */}
      <Plaque
        kicker={hallText.sign.kicker}
        title={hallText.sign.title}
        meta={hallText.sign.meta}
        accent={colors.accent}
        x={0}
        y={2}
        z={-8.74}
        yaw={0}
        width={2.6}
        height={1.3}
      />

      {museumLayout.hallColumns.map((at, index) => (
        <Column key={index} at={at} shaft={columnShaft} color={colors.muted} />
      ))}

      <Block box={museumLayout.hallPedestal} y1={0.6} color={colors.surface} roughness={0.7} />
      <Plaque
        kicker={hallText.centre.kicker}
        title={hallText.centre.title}
        accent={colors.accent}
        x={0}
        y={0.32}
        z={1.21}
        yaw={0}
        width={1.2}
        height={0.4}
      />

      {/* La sphère reste au-dessus des yeux (1,6 m) : on passe dessous sans la traverser. */}
      <group ref={globe} position={[0, 2.6, 0]}>
        <mesh>
          <sphereGeometry args={[0.7, 48, 32]} />
          <meshStandardMaterial
            color={colors.surface}
            roughness={0.55}
            emissive={colors.accent2}
            emissiveIntensity={0.12}
          />
        </mesh>
      </group>
      <Block box={{ minX: -0.012, maxX: 0.012, minZ: -0.012, maxZ: 0.012 }} y0={3.3} y1={HALL_H} color={colors.muted} roughness={0.5} />
      <pointLight position={[0, 2.6, 0]} color={colors.accent2} intensity={9} distance={18} decay={2} />

      {museumLayout.hallBenches.map((box, index) => {
        const wallSide = box.minX < 0 ? box.minX : box.maxX - BENCH_BACK;
        return (
          <group key={index}>
            <Block box={box} y0={BENCH_H - 0.08} y1={BENCH_H} color={colors.muted} roughness={0.6} />
            <Block
              box={{ ...box, minX: wallSide, maxX: wallSide + BENCH_BACK }}
              y0={BENCH_H}
              y1={BENCH_H + 0.45}
              color={colors.muted}
              roughness={0.6}
            />
          </group>
        );
      })}

      <Block box={museumLayout.hallCounter} y1={COUNTER_H - 0.04} color={colors.surface} roughness={0.5} />
      <Block box={museumLayout.hallCounter} y0={COUNTER_H - 0.04} y1={COUNTER_H} color={colors.muted} roughness={0.4} />
    </group>
  );
}

/** Colonne : pied carré, fût, chapiteau carré. Le fût est partagé entre les colonnes. */
function Column({ at, shaft, color }: { at: Vec2; shaft: THREE.CylinderGeometry; color: string }) {
  const foot: Box = { minX: at.x - 0.5, maxX: at.x + 0.5, minZ: at.z - 0.5, maxZ: at.z + 0.5 };
  return (
    <group>
      <Block box={foot} y1={0.25} color={color} roughness={0.7} />
      <mesh geometry={shaft} position={[at.x, HALL_H / 2, at.z]}>
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <Block box={foot} y0={HALL_H - 0.3} y1={HALL_H} color={color} roughness={0.7} />
    </group>
  );
}
