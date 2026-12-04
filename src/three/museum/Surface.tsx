"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { HALL_H, type Box } from "./layout";
import { TILE, type Finish, type Finishes } from "./finishes";

/**
 * Pavé dont les UV sont en mètres : une tuile de `tile` mètres sur chaque face,
 * quelle que soit la taille de la face. Sans cela, un mur de 18 m serait étiré
 * sur une seule texture.
 */
export function tiledBox(width: number, height: number, depth: number, tile: number): THREE.BoxGeometry {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const nx = Math.abs(normal.getX(i));
    const ny = Math.abs(normal.getY(i));
    if (ny > 0.5) uv.setXY(i, x / tile, z / tile); // dessus et dessous
    else if (nx > 0.5) uv.setXY(i, z / tile, y / tile); // faces latérales
    else uv.setXY(i, x / tile, y / tile); // faces avant et arrière
  }
  uv.needsUpdate = true;
  return geometry;
}

type Props = {
  box: Box;
  /** Hauteur de la base et du sommet, par défaut le sol et la hauteur du hall. */
  y0?: number;
  y1?: number;
  finish: Finish;
  materials: Finishes;
  /** Projette une ombre : seuls les volumes qui font une ombre utile le font (voir Hall.tsx). */
  casts?: boolean;
};

/** Pavé de matière (marbre, plâtre ou chêne). Le matériau est partagé : voir useFinishes. */
export function Surface({ box, y0 = 0, y1 = HALL_H, finish, materials, casts = false }: Props) {
  const width = box.maxX - box.minX;
  const height = y1 - y0;
  const depth = box.maxZ - box.minZ;
  const tile = TILE[finish];
  const geometry = useMemo(() => tiledBox(width, height, depth, tile), [width, height, depth, tile]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      material={materials[finish]}
      castShadow={casts}
      receiveShadow
      position={[(box.minX + box.maxX) / 2, (y0 + y1) / 2, (box.minZ + box.maxZ) / 2]}
    />
  );
}
