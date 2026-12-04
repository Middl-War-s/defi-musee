"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { DecorPlacement } from "./placement";
import { imagingTexture } from "./surfaces";

/*
 * Décor de la salle Santé : mobilier d'hôpital simple, en volumes sobres.
 * Chaque objet est posé au sol contre un mur : son origine est au pied du mur,
 * sa face avant (+Z local) regarde la salle. Les matériaux sont partagés.
 */

let shared: ReturnType<typeof makeMaterials> | null = null;

function makeMaterials() {
  return {
    laminate: new THREE.MeshStandardMaterial({ color: "#F1F4F3", roughness: 0.45 }),
    steel: new THREE.MeshStandardMaterial({ color: "#B9C2C6", roughness: 0.3, metalness: 0.85 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: "#6F7B80", roughness: 0.35, metalness: 0.8 }),
    glass: new THREE.MeshStandardMaterial({
      color: "#DDEFF2",
      roughness: 0.05,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    }),
    bagFluid: new THREE.MeshStandardMaterial({
      color: "#E8F4F8",
      roughness: 0.2,
      transparent: true,
      opacity: 0.55,
    }),
    amber: new THREE.MeshStandardMaterial({ color: "#B8742F", roughness: 0.25, transparent: true, opacity: 0.85 }),
    clearVial: new THREE.MeshStandardMaterial({ color: "#D9E7EA", roughness: 0.15, transparent: true, opacity: 0.6 }),
    rubber: new THREE.MeshStandardMaterial({ color: "#2B3236", roughness: 0.7 }),
    signGreen: new THREE.MeshStandardMaterial({ color: "#2F7D6B", roughness: 0.6 }),
    signWhite: new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      emissive: "#FFFFFF",
      emissiveIntensity: 0.6,
      roughness: 0.5,
    }),
    lightboxGlow: new THREE.MeshBasicMaterial({ color: "#EEF6FA", toneMapped: false }),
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

/** Négatoscope : boîte lumineuse murale avec un cliché (radio du thorax ou scanner). */
export function Lightbox({ placement, variant }: { placement: DecorPlacement; variant: number }) {
  const m = materials();
  const film = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: imagingTexture(variant % 2 === 0 ? "chest" : "scan"),
        toneMapped: false,
      }),
    [variant],
  );
  return (
    <Placed placement={placement}>
      <group position={[0, 1.75, -0.04 + 0.03]}>
        <mesh material={m.laminate}>
          <boxGeometry args={[1.1, 0.86, 0.06]} />
        </mesh>
        {/* Deux plaques lumineuses côte à côte, un cliché dans chacune. */}
        {[-0.26, 0.26].map((x, i) => (
          <group key={x} position={[x, 0.02, 0.031]}>
            <mesh material={m.lightboxGlow}>
              <planeGeometry args={[0.48, 0.7]} />
            </mesh>
            {i === 0 || variant % 2 === 0 ? (
              <mesh position={[0, 0, 0.002]} material={film}>
                <planeGeometry args={[0.4, 0.5]} />
              </mesh>
            ) : null}
          </group>
        ))}
        <mesh position={[0, -0.4, 0.031]} material={m.darkSteel}>
          <boxGeometry args={[1.0, 0.03, 0.01]} />
        </mesh>
      </group>
    </Placed>
  );
}

/** Vitrine d'instruments : meuble bas, cage de verre, flacons, stéthoscope, seringues. */
export function Vitrine({ placement, accent }: { placement: DecorPlacement; accent: string }) {
  const m = materials();
  const stripe = useMemo(() => new THREE.MeshStandardMaterial({ color: accent, roughness: 0.5 }), [accent]);
  const z = 0; // centre de la profondeur (0,5 m)
  return (
    <Placed placement={placement}>
      {/* Meuble bas */}
      <mesh position={[0, 0.45, z]} material={m.laminate}>
        <boxGeometry args={[1.2, 0.9, 0.5]} />
      </mesh>
      <mesh position={[0, 0.82, z + 0.251]} material={stripe}>
        <boxGeometry args={[1.2, 0.02, 0.004]} />
      </mesh>
      {/* Cage de verre et montants */}
      <mesh position={[0, 1.4, z]} material={m.glass}>
        <boxGeometry args={[1.16, 1.0, 0.46]} />
      </mesh>
      {[-0.58, 0.58].flatMap((x) =>
        [-0.23, 0.23].map((dz) => (
          <mesh key={`${x}${dz}`} position={[x, 1.4, z + dz]} material={m.steel}>
            <boxGeometry args={[0.02, 1.0, 0.02]} />
          </mesh>
        )),
      )}
      <mesh position={[0, 1.92, z]} material={m.laminate}>
        <boxGeometry args={[1.22, 0.05, 0.5]} />
      </mesh>
      <mesh position={[0, 1.35, z]} material={m.glass}>
        <boxGeometry args={[1.12, 0.01, 0.42]} />
      </mesh>
      {/* Étage bas : flacons et stéthoscope */}
      {[-0.42, -0.32, -0.22].map((x, i) => (
        <mesh key={x} position={[x, 0.98, z]} material={i === 1 ? m.clearVial : m.amber}>
          <cylinderGeometry args={[0.035, 0.035, 0.16, 16]} />
        </mesh>
      ))}
      <group position={[0.2, 0.91, z]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.rubber}>
          <torusGeometry args={[0.13, 0.008, 8, 32]} />
        </mesh>
        <mesh position={[0.13, 0.01, 0]} rotation={[0, 0, Math.PI / 2]} material={m.steel}>
          <cylinderGeometry args={[0.035, 0.035, 0.02, 20]} />
        </mesh>
      </group>
      {/* Étage haut : seringues et haricot */}
      {[-0.05, 0.0, 0.05].map((dz) => (
        <mesh key={dz} position={[-0.25, 1.375, z + dz]} rotation={[0, 0, Math.PI / 2]} material={m.clearVial}>
          <cylinderGeometry args={[0.012, 0.012, 0.22, 10]} />
        </mesh>
      ))}
      <mesh position={[0.25, 1.375, z]} scale={[1.6, 0.25, 1]} material={m.steel}>
        <sphereGeometry args={[0.08, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </Placed>
  );
}

/** Paillasse de lavage : meuble, plan inox, cuve, robinet col de cygne, placard haut. */
export function Sink({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      <mesh position={[0, 0.42, 0]} material={m.laminate}>
        <boxGeometry args={[1.8, 0.84, 0.6]} />
      </mesh>
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} position={[x, 0.42, 0.301]} material={m.darkSteel}>
          <boxGeometry args={[0.005, 0.8, 0.002]} />
        </mesh>
      ))}
      <mesh position={[0, 0.86, 0.01]} material={m.steel}>
        <boxGeometry args={[1.84, 0.04, 0.62]} />
      </mesh>
      <mesh position={[0.3, 0.875, 0.04]} material={m.darkSteel}>
        <boxGeometry args={[0.55, 0.012, 0.38]} />
      </mesh>
      {/* Robinet col de cygne */}
      <mesh position={[0.3, 1.05, -0.2]} material={m.steel}>
        <cylinderGeometry args={[0.015, 0.02, 0.36, 12]} />
      </mesh>
      <mesh position={[0.3, 1.23, -0.12]} rotation={[0, Math.PI / 2, 0]} material={m.steel}>
        <torusGeometry args={[0.08, 0.013, 8, 16, Math.PI]} />
      </mesh>
      {/* Distributeur de savon et placard haut */}
      <mesh position={[-0.2, 1.25, -0.25]} material={m.laminate}>
        <boxGeometry args={[0.12, 0.2, 0.08]} />
      </mesh>
      <mesh position={[0, 2.05, -0.12]} material={m.laminate}>
        <boxGeometry args={[1.8, 0.6, 0.35]} />
      </mesh>
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[x, 1.85, 0.056]} material={m.darkSteel}>
          <boxGeometry args={[0.12, 0.012, 0.012]} />
        </mesh>
      ))}
    </Placed>
  );
}

/** Pied à perfusion : piètement à cinq branches, mât, poche et tubulure. */
export function IvStand({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh
          key={i}
          position={[Math.sin((i / 5) * Math.PI * 2) * 0.13, 0.08, Math.cos((i / 5) * Math.PI * 2) * 0.13]}
          rotation={[0, (i / 5) * Math.PI * 2, 0]}
          material={m.steel}
        >
          <boxGeometry args={[0.025, 0.02, 0.26]} />
        </mesh>
      ))}
      <mesh position={[0, 1.0, 0]} material={m.steel}>
        <cylinderGeometry args={[0.012, 0.012, 1.9, 10]} />
      </mesh>
      <mesh position={[0, 1.92, 0]} rotation={[0, 0, Math.PI / 2]} material={m.steel}>
        <cylinderGeometry args={[0.008, 0.008, 0.34, 8]} />
      </mesh>
      <mesh position={[0.15, 1.72, 0]} material={m.bagFluid}>
        <boxGeometry args={[0.14, 0.24, 0.04]} />
      </mesh>
      <mesh position={[0.15, 1.3, 0.02]} material={m.clearVial}>
        <cylinderGeometry args={[0.003, 0.003, 0.6, 6]} />
      </mesh>
    </Placed>
  );
}

/** Signalétique sobre : une croix blanche sur un panneau vert (pas l'emblème de la Croix-Rouge). */
export function MedicalSign({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      <group position={[0, 3.25, 0]}>
        <mesh material={m.signGreen}>
          <boxGeometry args={[0.7, 0.7, 0.05]} />
        </mesh>
        <mesh position={[0, 0, 0.03]} material={m.signWhite}>
          <boxGeometry args={[0.44, 0.13, 0.01]} />
        </mesh>
        <mesh position={[0, 0, 0.03]} material={m.signWhite}>
          <boxGeometry args={[0.13, 0.44, 0.01]} />
        </mesh>
      </group>
    </Placed>
  );
}
