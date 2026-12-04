"use client";

import * as THREE from "three";
import type { DecorPlacement } from "./placement";

/*
 * Décor de la salle Environnement (serre) : arbres en bacs, plantes en pots,
 * bancs de bois et panneaux sobres. Volumes simples, matériaux partagés.
 * Origine au sol contre le mur, face avant (+Z local) vers la salle.
 */

let shared: ReturnType<typeof makeMaterials> | null = null;

function makeMaterials() {
  return {
    wood: new THREE.MeshStandardMaterial({ color: "#B48A5C", roughness: 0.75 }),
    darkWood: new THREE.MeshStandardMaterial({ color: "#7A5A3A", roughness: 0.8 }),
    terracotta: new THREE.MeshStandardMaterial({ color: "#B5653F", roughness: 0.85 }),
    soil: new THREE.MeshStandardMaterial({ color: "#3B2C22", roughness: 1 }),
    bark: new THREE.MeshStandardMaterial({ color: "#6B4F3A", roughness: 0.95 }),
    leaf: new THREE.MeshStandardMaterial({ color: "#3F7A45", roughness: 0.8, flatShading: true }),
    leafLight: new THREE.MeshStandardMaterial({ color: "#5E9A55", roughness: 0.8, flatShading: true }),
    stone: new THREE.MeshStandardMaterial({ color: "#8E8A82", roughness: 0.9 }),
    panel: new THREE.MeshStandardMaterial({ color: "#EFE8DA", roughness: 0.9 }),
    ink: new THREE.MeshStandardMaterial({ color: "#3A4A3C", roughness: 0.9 }),
  };
}

function materials() {
  if (!shared) shared = makeMaterials();
  return shared;
}

function Placed({ placement, children }: { placement: DecorPlacement; children: React.ReactNode }) {
  return (
    <group position={[placement.x, 0, placement.z]} rotation={[0, placement.yaw, 0]}>
      {children}
    </group>
  );
}

/** Arbre en bac de bois : tronc et houppier de quelques volumes. */
export function Planter({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      <mesh position={[0, 0.25, 0]} material={m.wood}>
        <boxGeometry args={[0.9, 0.5, 0.8]} />
      </mesh>
      <mesh position={[0, 0.51, 0]} material={m.soil}>
        <boxGeometry args={[0.82, 0.02, 0.72]} />
      </mesh>
      <mesh position={[0, 1.2, 0]} material={m.bark}>
        <cylinderGeometry args={[0.05, 0.08, 1.4, 10]} />
      </mesh>
      <mesh position={[0, 2.15, 0]} material={m.leaf}>
        <icosahedronGeometry args={[0.55, 1]} />
      </mesh>
      <mesh position={[0.28, 1.95, 0.1]} material={m.leafLight}>
        <icosahedronGeometry args={[0.38, 1]} />
      </mesh>
      <mesh position={[-0.25, 2.0, -0.08]} material={m.leafLight}>
        <icosahedronGeometry args={[0.34, 1]} />
      </mesh>
    </Placed>
  );
}

/** Plante en pot de terre cuite : feuillage en éventail. */
export function Plant({ placement, variant }: { placement: DecorPlacement; variant: number }) {
  const m = materials();
  const leaves = 7;
  return (
    <Placed placement={placement}>
      <mesh position={[0, 0.22, 0]} material={m.terracotta}>
        <cylinderGeometry args={[0.22, 0.16, 0.44, 20]} />
      </mesh>
      <mesh position={[0, 0.43, 0]} material={m.soil}>
        <cylinderGeometry args={[0.2, 0.2, 0.02, 20]} />
      </mesh>
      {Array.from({ length: leaves }, (_, i) => {
        const angle = (i / leaves) * Math.PI * 2 + variant;
        const tilt = 0.35 + (i % 3) * 0.12;
        return (
          <mesh
            key={i}
            position={[Math.sin(angle) * 0.1, 0.8, Math.cos(angle) * 0.1]}
            rotation={[Math.cos(angle) * tilt, 0, -Math.sin(angle) * tilt]}
            scale={[1, 1, 0.35]}
            material={i % 2 ? m.leaf : m.leafLight}
          >
            <coneGeometry args={[0.09, 0.8, 6]} />
          </mesh>
        );
      })}
    </Placed>
  );
}

/** Banc de bois sur deux pieds de pierre. */
export function Bench({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.2, 0]} material={m.stone}>
          <boxGeometry args={[0.12, 0.4, 0.4]} />
        </mesh>
      ))}
      {[-0.13, 0, 0.13].map((z) => (
        <mesh key={z} position={[0, 0.43, z]} material={m.wood}>
          <boxGeometry args={[1.4, 0.05, 0.11]} />
        </mesh>
      ))}
    </Placed>
  );
}

/** Panneau sobre : cadre de bois, fond clair, lignes de texte suggérées et une feuille. */
export function InfoPanel({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      <group position={[0, 1.55, 0]}>
        <mesh material={m.darkWood}>
          <boxGeometry args={[0.7, 0.9, 0.05]} />
        </mesh>
        <mesh position={[0, 0, 0.026]} material={m.panel}>
          <planeGeometry args={[0.62, 0.82]} />
        </mesh>
        <mesh position={[0, 0.22, 0.03]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1.6, 1]} material={m.leaf}>
          <circleGeometry args={[0.07, 4]} />
        </mesh>
        {[0.02, -0.06, -0.14, -0.22].map((y, i) => (
          <mesh key={y} position={[0, y, 0.03]} material={m.ink}>
            <planeGeometry args={[i === 3 ? 0.3 : 0.46, 0.025]} />
          </mesh>
        ))}
      </group>
    </Placed>
  );
}
