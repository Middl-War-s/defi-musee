"use client";

import * as THREE from "three";
import { BENCH, WALL_H, type Box } from "./layout";
import { GALLERY } from "./gallery";
import { SurfaceBlock, type SurfaceName } from "./surfaces";

type Props = {
  box: Box;
  y0?: number;
  y1?: number;
  color: string;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  /** Reflets de la carte d'environnement (1 par défaut). */
  envMapIntensity?: number;
  /** Porte une ombre (socles, bornes). Toutes les surfaces en reçoivent. */
  castShadow?: boolean;
};

const PLINTH_HEIGHT = 0.12;

/** La boîte élargie de `d` mètres de chaque côté (plinthes, moulures). */
export function grow(box: Box, d: number): Box {
  return { minX: box.minX - d, maxX: box.maxX + d, minZ: box.minZ - d, maxZ: box.maxZ + d };
}

/**
 * Mur de plâtre, avec sa plinthe en bas et une corniche moulurée en haut
 * (deux ressauts). Plinthe et corniche entourent le pavé : elles se lisent
 * des deux côtés et aux extrémités.
 */
export function Wall({ box, surface = "wall" }: { box: Box; surface?: SurfaceName }) {
  return (
    <>
      <SurfaceBlock box={box} surface={surface} />
      <Block box={grow(box, 0.018)} y1={PLINTH_HEIGHT} color={GALLERY.plinth} roughness={0.55} />
      <Block box={grow(box, 0.025)} y0={WALL_H - 0.22} y1={WALL_H - 0.16} color={GALLERY.molding} roughness={0.7} />
      <Block box={grow(box, 0.05)} y0={WALL_H - 0.16} y1={WALL_H} color={GALLERY.molding} roughness={0.7} />
    </>
  );
}

// Géométries et matériaux partagés : deux pavés de mêmes dimensions (ou de même couleur)
// utilisent le même objet, donc un seul envoi au GPU. Ils ne sont jamais libérés (le musée
// n'en a qu'une poignée), et le mesh ne les libère pas non plus (dispose={null}).
const boxes = new Map<string, THREE.BoxGeometry>();
const materials = new Map<string, THREE.MeshStandardMaterial>();

function sharedBox(width: number, height: number, depth: number): THREE.BoxGeometry {
  const key = [width, height, depth].map((value) => value.toFixed(3)).join("|");
  let geometry = boxes.get(key);
  if (!geometry) {
    geometry = new THREE.BoxGeometry(width, height, depth);
    boxes.set(key, geometry);
  }
  return geometry;
}

function sharedMaterial(
  color: string,
  roughness: number,
  emissive: string,
  emissiveIntensity: number,
  envMapIntensity: number,
) {
  const key = [color, roughness, emissive, emissiveIntensity, envMapIntensity].join("|");
  let material = materials.get(key);
  if (!material) {
    material = new THREE.MeshStandardMaterial({ color, roughness, emissive, emissiveIntensity, envMapIntensity });
    materials.set(key, material);
  }
  return material;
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
  envMapIntensity = 1,
  castShadow = false,
}: Props) {
  return (
    <mesh
      position={[(box.minX + box.maxX) / 2, (y0 + y1) / 2, (box.minZ + box.maxZ) / 2]}
      geometry={sharedBox(box.maxX - box.minX, y1 - y0, box.maxZ - box.minZ)}
      material={sharedMaterial(color, roughness, emissive, emissiveIntensity, envMapIntensity)}
      castShadow={castShadow}
      receiveShadow
      dispose={null}
    />
  );
}

/** Banc de musée : une assise de bois sur deux pieds de métal, le long de la boîte. */
export function Bench({ box }: { box: Box }) {
  const alongX = box.maxX - box.minX > box.maxZ - box.minZ;
  const legs = [0.12, 0.88].map((t): Box => {
    if (alongX) {
      const x = box.minX + (box.maxX - box.minX) * t;
      return { minX: x - 0.03, maxX: x + 0.03, minZ: box.minZ + 0.04, maxZ: box.maxZ - 0.04 };
    }
    const z = box.minZ + (box.maxZ - box.minZ) * t;
    return { minX: box.minX + 0.04, maxX: box.maxX - 0.04, minZ: z - 0.03, maxZ: z + 0.03 };
  });
  return (
    <>
      <Block box={box} y0={BENCH.seat - 0.06} y1={BENCH.seat} color={GALLERY.bench} roughness={0.45} castShadow />
      {legs.map((leg, index) => (
        <Block key={index} box={leg} y1={BENCH.seat - 0.06} color={GALLERY.metal} roughness={0.35} castShadow />
      ))}
    </>
  );
}
