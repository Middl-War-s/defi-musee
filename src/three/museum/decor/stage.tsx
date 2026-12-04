"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { DecorPlacement } from "./placement";

/*
 * Décor de la salle Culture et société : cinéma (écran, fauteuils), sport
 * (gradins, vitrine de trophées) et vie publique (projecteurs de tribune).
 * Sans logo ni marque. Origine au sol contre le mur, face avant (+Z local)
 * vers la salle.
 */

let shared: ReturnType<typeof makeMaterials> | null = null;

function makeMaterials() {
  return {
    velvet: new THREE.MeshStandardMaterial({ color: "#7A2340", roughness: 0.95 }),
    black: new THREE.MeshStandardMaterial({ color: "#16141A", roughness: 0.6 }),
    metal: new THREE.MeshStandardMaterial({ color: "#8C8F96", roughness: 0.35, metalness: 0.8 }),
    gold: new THREE.MeshStandardMaterial({ color: "#C9A24A", roughness: 0.3, metalness: 0.9 }),
    silver: new THREE.MeshStandardMaterial({ color: "#C8CCD2", roughness: 0.3, metalness: 0.9 }),
    step: new THREE.MeshStandardMaterial({ color: "#3A3F4A", roughness: 0.8 }),
    wood: new THREE.MeshStandardMaterial({ color: "#6B4A35", roughness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({
      color: "#DDEFF2",
      roughness: 0.05,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    }),
    screen: new THREE.MeshBasicMaterial({ color: "#D9DCE2", toneMapped: false }),
    lens: new THREE.MeshBasicMaterial({ color: "#FFF1D6", toneMapped: false }),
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

/** Écran de cinéma au-dessus de la borne de quiz : cadre noir, toile claire, liseré de la salle. */
export function CinemaScreen({ placement, accent }: { placement: DecorPlacement; accent: string }) {
  const m = materials();
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: accent, roughness: 0.5 }), [accent]);
  return (
    <Placed placement={placement}>
      <group position={[0, 3.15, 0]}>
        <mesh material={m.black}>
          <boxGeometry args={[2.5, 1.2, 0.05]} />
        </mesh>
        <mesh position={[0, 0, 0.026]} material={m.screen}>
          <planeGeometry args={[2.3, 1.0]} />
        </mesh>
        <mesh position={[0, -0.61, 0.02]} material={trim}>
          <boxGeometry args={[2.5, 0.02, 0.02]} />
        </mesh>
      </group>
    </Placed>
  );
}

/** Deux fauteuils de cinéma en velours, accoudoirs et pied commun. */
export function Seats({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      <mesh position={[0, 0.05, 0]} material={m.black}>
        <boxGeometry args={[1.3, 0.1, 0.5]} />
      </mesh>
      {[-0.33, 0.33].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.45, 0.05]} material={m.velvet}>
            <boxGeometry args={[0.52, 0.12, 0.45]} />
          </mesh>
          <mesh position={[0, 0.85, -0.17]} rotation={[-0.12, 0, 0]} material={m.velvet}>
            <boxGeometry args={[0.52, 0.7, 0.1]} />
          </mesh>
        </group>
      ))}
      {[-0.63, 0, 0.63].map((x) => (
        <mesh key={x} position={[x, 0.55, 0]} material={m.black}>
          <boxGeometry args={[0.06, 0.1, 0.45]} />
        </mesh>
      ))}
    </Placed>
  );
}

/** Gradins : trois marches, assises claires au bord de chacune. */
export function Bleachers({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      {/* Marche la plus haute contre le mur, la plus basse côté salle. */}
      {[0.6, 0.4, 0.2].map((height, i) => {
        const z = -0.3 + i * 0.3;
        return (
          <group key={height}>
            <mesh position={[0, height / 2, z]} material={m.step}>
              <boxGeometry args={[1.8, height, 0.3]} />
            </mesh>
            <mesh position={[0, height + 0.015, z + 0.08]} material={m.silver}>
              <boxGeometry args={[1.7, 0.03, 0.1]} />
            </mesh>
          </group>
        );
      })}
    </Placed>
  );
}

/** Coupe : pied, tige et vasque, en or ou en argent. */
function Cup({ x, y, material, scale }: { x: number; y: number; material: THREE.Material; scale: number }) {
  return (
    <group position={[x, y, 0]} scale={scale}>
      <mesh position={[0, 0.02, 0]} material={material}>
        <cylinderGeometry args={[0.06, 0.07, 0.04, 16]} />
      </mesh>
      <mesh position={[0, 0.1, 0]} material={material}>
        <cylinderGeometry args={[0.015, 0.02, 0.12, 10]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} rotation={[Math.PI, 0, 0]} material={material}>
        <sphereGeometry args={[0.08, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
}

/** Vitrine de trophées : meuble bas, cage de verre, coupes et médailles. */
export function TrophyCase({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      <mesh position={[0, 0.45, 0]} material={m.wood}>
        <boxGeometry args={[1.0, 0.9, 0.45]} />
      </mesh>
      <mesh position={[0, 1.4, 0]} material={m.glass}>
        <boxGeometry args={[0.96, 1.0, 0.42]} />
      </mesh>
      <mesh position={[0, 1.92, 0]} material={m.wood}>
        <boxGeometry args={[1.02, 0.05, 0.45]} />
      </mesh>
      <mesh position={[0, 1.4, 0]} material={m.glass}>
        <boxGeometry args={[0.92, 0.01, 0.38]} />
      </mesh>
      <Cup x={-0.28} y={0.9} material={m.gold} scale={1.4} />
      <Cup x={0.05} y={0.9} material={m.silver} scale={1.1} />
      <Cup x={0.3} y={1.41} material={m.gold} scale={1} />
      {[-0.3, -0.12].map((x, i) => (
        <mesh key={x} position={[x, 1.55, -0.1]} rotation={[0.2, 0, 0]} material={i ? m.silver : m.gold}>
          <cylinderGeometry args={[0.05, 0.05, 0.01, 20]} />
        </mesh>
      ))}
    </Placed>
  );
}

/** Projecteur de scène sur pied (tribune, plateau), dirigé vers le plafond. */
export function StageLight({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      {[0, 1, 2].map((i) => {
        const angle = (i / 3) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.sin(angle) * 0.16, 0.45, Math.cos(angle) * 0.16]}
            rotation={[Math.cos(angle) * 0.35, 0, -Math.sin(angle) * 0.35]}
            material={m.metal}
          >
            <cylinderGeometry args={[0.012, 0.015, 0.95, 8]} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.2, 0]} material={m.metal}>
        <cylinderGeometry args={[0.015, 0.015, 0.6, 8]} />
      </mesh>
      <group position={[0, 1.55, 0]} rotation={[-0.6, 0, 0]}>
        <mesh material={m.black}>
          <cylinderGeometry args={[0.12, 0.1, 0.3, 20]} />
        </mesh>
        <mesh position={[0, 0.151, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.lens}>
          <circleGeometry args={[0.1, 20]} />
        </mesh>
      </group>
    </Placed>
  );
}
