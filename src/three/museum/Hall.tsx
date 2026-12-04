"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Group } from "three";
import { hallText } from "@/src/data/hall";
import { BENCH_H, COLUMN_R, COUNTER_H, HALL_H, museumLayout, type Box, type Vec2 } from "./layout";
import { Block } from "./Block";
import { useFinishes, TILE, type Finishes } from "./finishes";
import { Plaque } from "./Plaque";
import { Surface } from "./Surface";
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

/** Fût de colonne : une tuile de marbre tous les TILE.marbre mètres, autour comme en hauteur. */
function columnShaftGeometry(): THREE.CylinderGeometry {
  const radius = COLUMN_R * 1.04; // rayon moyen du fût (plus large en bas)
  const geometry = new THREE.CylinderGeometry(COLUMN_R, COLUMN_R * 1.08, HALL_H, 28);
  const uv = geometry.attributes.uv;
  const around = (2 * Math.PI * radius) / TILE.marbre;
  const along = HALL_H / TILE.marbre;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * around, uv.getY(i) * along);
  uv.needsUpdate = true;
  return geometry;
}

/**
 * Le hall : sol de marbre, plafond et murs de plâtre percés de baies, plinthe et
 * corniche, colonnes de marbre, bancs et plan du comptoir en chêne, plan des
 * salles, et au centre une sphère suspendue au-dessus d'un socle de marbre.
 */
export function Hall() {
  const { reduceMotion } = useMuseumRuntime();
  const colors = palette();
  const finishes = useFinishes();
  const globe = useRef<Group>(null);

  const columnShaft = useMemo(() => columnShaftGeometry(), []);
  useEffect(() => () => columnShaft.dispose(), [columnShaft]);

  useFrame((_, delta) => {
    if (globe.current && !reduceMotion) globe.current.rotation.y += delta * 0.15;
  });

  return (
    <group>
      <Surface box={museumLayout.hallFloor} y1={0.02} finish="marbre" materials={finishes} />
      <Surface box={museumLayout.hallFloor} y0={HALL_H} y1={HALL_H + 0.05} finish="platre" materials={finishes} />

      {museumLayout.hallWalls.map((box, index) => (
        <group key={index}>
          <Surface box={box} y1={HALL_H} finish="platre" materials={finishes} />
          <Surface box={grow(box, 0.06)} y1={0.16} finish="marbre" materials={finishes} />
          <Surface box={grow(box, 0.08)} y0={HALL_H - 0.35} y1={HALL_H} finish="platre" materials={finishes} />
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
        <Column key={index} at={at} shaft={columnShaft} materials={finishes} />
      ))}

      <Surface box={museumLayout.hallPedestal} y1={0.6} finish="marbre" materials={finishes} />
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
            <Surface box={box} y0={BENCH_H - 0.08} y1={BENCH_H} finish="chene" materials={finishes} />
            <Surface
              box={{ ...box, minX: wallSide, maxX: wallSide + BENCH_BACK }}
              y0={BENCH_H}
              y1={BENCH_H + 0.45}
              finish="chene"
              materials={finishes}
            />
          </group>
        );
      })}

      <Surface box={museumLayout.hallCounter} y1={COUNTER_H - 0.04} finish="platre" materials={finishes} />
      <Surface box={museumLayout.hallCounter} y0={COUNTER_H - 0.04} y1={COUNTER_H} finish="chene" materials={finishes} />
    </group>
  );
}

/** Colonne : pied carré, fût de marbre, chapiteau carré. Le fût est partagé entre les colonnes. */
function Column({ at, shaft, materials }: { at: Vec2; shaft: THREE.CylinderGeometry; materials: Finishes }) {
  const foot: Box = { minX: at.x - 0.5, maxX: at.x + 0.5, minZ: at.z - 0.5, maxZ: at.z + 0.5 };
  return (
    <group>
      <Surface box={foot} y1={0.25} finish="marbre" materials={materials} />
      <mesh geometry={shaft} material={materials.marbre} position={[at.x, HALL_H / 2, at.z]} />
      <Surface box={foot} y0={HALL_H - 0.3} y1={HALL_H} finish="marbre" materials={materials} />
    </group>
  );
}
