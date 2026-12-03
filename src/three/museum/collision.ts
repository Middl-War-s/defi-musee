import type { Box } from "./layout";

/**
 * Repousse un point (x, z) hors des boîtes, comme un cercle de rayon `radius`.
 * Pour chaque boîte touchée, on sort par le côté le plus proche. Deux passes
 * suffisent pour les coins.
 */
export function resolveCollisions(
  x: number,
  z: number,
  radius: number,
  boxes: readonly Box[],
): { x: number; z: number } {
  let px = x;
  let pz = z;
  for (let pass = 0; pass < 2; pass++) {
    for (const box of boxes) {
      const minX = box.minX - radius;
      const maxX = box.maxX + radius;
      const minZ = box.minZ - radius;
      const maxZ = box.maxZ + radius;
      if (px <= minX || px >= maxX || pz <= minZ || pz >= maxZ) continue;

      const toLeft = px - minX;
      const toRight = maxX - px;
      const toBack = pz - minZ;
      const toFront = maxZ - pz;
      const least = Math.min(toLeft, toRight, toBack, toFront);
      if (least === toLeft) px = minX;
      else if (least === toRight) px = maxX;
      else if (least === toBack) pz = minZ;
      else pz = maxZ;
    }
  }
  return { x: px, z: pz };
}
