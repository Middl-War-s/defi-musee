"use client";

import * as THREE from "three";
import { WALL_H, type Box } from "./layout";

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
