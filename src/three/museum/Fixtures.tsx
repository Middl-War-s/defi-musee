"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { WALL_H, type RoomLayout } from "./layout";
import { Block } from "./Block";
import { GALLERY } from "./gallery";
import { aimsOf } from "./spots";

const RAIL_DEPTH = 0.05; // hauteur du profilé sous le plafond
const BODY_LENGTH = 0.22;
const STEM_LENGTH = WALL_H - RAIL_DEPTH;

/** Géométries et matériau des spots, partagés par toutes les salles. */
const parts = {
  body: new THREE.CylinderGeometry(0.055, 0.045, BODY_LENGTH, 16),
  stem: new THREE.CylinderGeometry(0.012, 0.012, 1, 6),
  lens: new THREE.CircleGeometry(0.042, 16),
};

function useFixtureMaterials() {
  const materials = useMemo(
    () => ({
      metal: new THREE.MeshStandardMaterial({ color: GALLERY.metal, roughness: 0.35, metalness: 0.6 }),
      lens: new THREE.MeshBasicMaterial({ color: GALLERY.light, toneMapped: false }),
    }),
    [],
  );
  useEffect(
    () => () => {
      materials.metal.dispose();
      materials.lens.dispose();
    },
    [materials],
  );
  return materials;
}

/** Place les instances d'un InstancedMesh (hors rendu React). */
function setInstances(mesh: THREE.InstancedMesh, matrices: THREE.Matrix4[]): void {
  matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}

/**
 * Rails de spots au plafond et leurs projecteurs, chacun orienté vers l'œuvre
 * qu'il éclaire (les lumières elles-mêmes sont dans Lighting). Un seul
 * InstancedMesh par pièce de spot : peu d'appels de dessin.
 */
export function SpotRails({ layout }: { layout: RoomLayout }) {
  const materials = useFixtureMaterials();
  const body = useRef<THREE.InstancedMesh>(null);
  const stem = useRef<THREE.InstancedMesh>(null);
  const lens = useRef<THREE.InstancedMesh>(null);

  const placement = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    const bodies: THREE.Matrix4[] = [];
    const stems: THREE.Matrix4[] = [];
    const lenses: THREE.Matrix4[] = [];
    for (const aim of aimsOf(layout)) {
      const dir = aim.to.clone().sub(aim.from).normalize();
      // Le cylindre (axe Y) pointe vers sa cible ; la lentille ferme son ouverture.
      const tilt = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().negate());
      const center = aim.from.clone().addScaledVector(dir, -0.06);
      bodies.push(new THREE.Matrix4().compose(center, tilt, new THREE.Vector3(1, 1, 1)));
      const lensAt = center.clone().addScaledVector(dir, BODY_LENGTH / 2 + 0.001);
      const facing = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
      lenses.push(new THREE.Matrix4().compose(lensAt, facing, new THREE.Vector3(1, 1, 1)));
      const top = STEM_LENGTH;
      const length = top - center.y;
      stems.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(center.x, center.y + length / 2, center.z),
          new THREE.Quaternion(),
          new THREE.Vector3(1, length, 1),
        ),
      );
    }
    return { bodies, stems, lenses };
  }, [layout]);

  useLayoutEffect(() => {
    if (body.current) setInstances(body.current, placement.bodies);
    if (stem.current) setInstances(stem.current, placement.stems);
    if (lens.current) setInstances(lens.current, placement.lenses);
  }, [placement]);

  const count = placement.bodies.length;
  return (
    <>
      {layout.rails.map((box, index) => (
        <Block key={index} box={box} y0={WALL_H - RAIL_DEPTH} y1={WALL_H} color={GALLERY.metal} roughness={0.4} />
      ))}
      <instancedMesh ref={body} args={[parts.body, materials.metal, count]} />
      <instancedMesh ref={stem} args={[parts.stem, materials.metal, count]} />
      <instancedMesh ref={lens} args={[parts.lens, materials.lens, count]} />
    </>
  );
}
