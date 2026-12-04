"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMuseumRuntime } from "../runtime";
import type { DecorPlacement } from "./placement";
import { gasGiantTexture } from "./surfaces";

/*
 * Décor de la salle Espace (planétarium) : maquettes sur socles, éclairées par
 * un spot chacune, et une planète à anneaux suspendue sous la voûte. Origine de
 * chaque objet au sol, contre le mur ; face avant (+Z local) vers la salle.
 * Maquettes génériques : aucun logo, aucun engin réel reproduit.
 */

let shared: ReturnType<typeof makeMaterials> | null = null;

function makeMaterials() {
  return {
    plinth: new THREE.MeshStandardMaterial({ color: "#232838", roughness: 0.55, metalness: 0.2 }),
    hull: new THREE.MeshStandardMaterial({ color: "#E9EAEC", roughness: 0.45 }),
    band: new THREE.MeshStandardMaterial({ color: "#1C1E24", roughness: 0.6 }),
    engine: new THREE.MeshStandardMaterial({ color: "#5C6068", roughness: 0.35, metalness: 0.8 }),
    foil: new THREE.MeshStandardMaterial({ color: "#C9A14A", roughness: 0.32, metalness: 0.9 }),
    solar: new THREE.MeshStandardMaterial({ color: "#1D2B57", roughness: 0.25, metalness: 0.6 }),
    frame: new THREE.MeshStandardMaterial({ color: "#A7ADB8", roughness: 0.35, metalness: 0.8 }),
    tube: new THREE.MeshStandardMaterial({ color: "#F1F1EE", roughness: 0.4 }),
    ring: new THREE.MeshStandardMaterial({
      color: "#D8C29A",
      roughness: 0.8,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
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

/** Socle cylindrique avec un liseré à la couleur de la salle. */
function Plinth({ radius, height, accent }: { radius: number; height: number; accent: THREE.Material }) {
  const m = materials();
  return (
    <>
      <mesh position={[0, height / 2, 0]} material={m.plinth}>
        <cylinderGeometry args={[radius, radius * 1.05, height, 32]} />
      </mesh>
      <mesh position={[0, height - 0.03, 0]} material={accent}>
        <cylinderGeometry args={[radius + 0.005, radius + 0.005, 0.015, 32]} />
      </mesh>
    </>
  );
}

/**
 * Spot dirigé vers un point local du groupe (la maquette). La cible est un
 * enfant du groupe : elle suit la position et la rotation de l'objet.
 */
function Spot({ from, to, intensity }: { from: [number, number, number]; to: [number, number, number]; intensity: number }) {
  const light = useRef<THREE.SpotLight>(null);
  const target = useRef<THREE.Object3D>(null);
  useLayoutEffect(() => {
    if (light.current && target.current) light.current.target = target.current;
  }, []);
  return (
    <>
      <spotLight
        ref={light}
        position={from}
        color="#FFF2DE"
        intensity={intensity}
        distance={6}
        angle={0.42}
        penumbra={0.7}
        decay={1.6}
      />
      <object3D ref={target} position={to} />
    </>
  );
}

function useAccent(accent: string) {
  return useMemo(
    () => new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.6, roughness: 0.4 }),
    [accent],
  );
}

/** Maquette de lanceur à trois étages, sur socle, avec son spot. */
export function Rocket({ placement, accent }: { placement: DecorPlacement; accent: string }) {
  const m = materials();
  const ring = useAccent(accent);
  const base = 0.5;
  return (
    <Placed placement={placement}>
      <Plinth radius={0.4} height={base} accent={ring} />
      <group position={[0, base, 0]}>
        {/* Tuyère et premier étage */}
        <mesh position={[0, 0.08, 0]} material={m.engine}>
          <cylinderGeometry args={[0.06, 0.1, 0.16, 20]} />
        </mesh>
        <mesh position={[0, 0.66, 0]} material={m.hull}>
          <cylinderGeometry args={[0.11, 0.11, 1.0, 24]} />
        </mesh>
        <mesh position={[0, 1.18, 0]} material={m.band}>
          <cylinderGeometry args={[0.112, 0.112, 0.05, 24]} />
        </mesh>
        <mesh position={[0, 1.5, 0]} material={m.hull}>
          <cylinderGeometry args={[0.09, 0.11, 0.6, 24]} />
        </mesh>
        <mesh position={[0, 1.82, 0]} material={m.band}>
          <cylinderGeometry args={[0.092, 0.092, 0.04, 24]} />
        </mesh>
        <mesh position={[0, 2.0, 0]} material={m.hull}>
          <cylinderGeometry args={[0.07, 0.09, 0.32, 24]} />
        </mesh>
        <mesh position={[0, 2.28, 0]} material={m.hull}>
          <coneGeometry args={[0.07, 0.24, 24]} />
        </mesh>
        {/* Ailerons */}
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={i}
            position={[Math.sin((i * Math.PI) / 2) * 0.15, 0.32, Math.cos((i * Math.PI) / 2) * 0.15]}
            rotation={[0, (i * Math.PI) / 2, 0]}
            material={m.band}
          >
            <boxGeometry args={[0.012, 0.3, 0.12]} />
          </mesh>
        ))}
      </group>
      <Spot from={[0, 3.9, 1.4]} to={[0, 1.6, 0]} intensity={7} />
    </Placed>
  );
}

/** Maquette de satellite : corps doré, deux panneaux solaires, antenne parabolique. */
export function Satellite({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  const base = 0.85;
  return (
    <Placed placement={placement}>
      <mesh position={[0, base / 2, 0]} material={m.plinth}>
        <boxGeometry args={[0.6, base, 0.5]} />
      </mesh>
      <mesh position={[0, base + 0.04, 0]} material={m.frame}>
        <cylinderGeometry args={[0.015, 0.015, 0.08, 8]} />
      </mesh>
      <group position={[0, base + 0.3, 0]} rotation={[0.1, 0, 0]}>
        <mesh material={m.foil}>
          <boxGeometry args={[0.26, 0.3, 0.26]} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.18, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.frame}>
              <cylinderGeometry args={[0.008, 0.008, 0.1, 6]} />
            </mesh>
            <mesh position={[side * 0.44, 0, 0]} material={m.solar}>
              <boxGeometry args={[0.42, 0.2, 0.01]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.2, 0.05]} rotation={[-0.6, 0, 0]} material={m.frame}>
          <sphereGeometry args={[0.1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 3]} />
        </mesh>
      </group>
      <Spot from={[0, 3.6, 1.3]} to={[0, base + 0.3, 0]} intensity={5} />
    </Placed>
  );
}

/** Lunette astronomique sur trépied, pointée vers la voûte. */
export function Telescope({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  return (
    <Placed placement={placement}>
      {[0, 1, 2].map((i) => {
        const angle = (i / 3) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.sin(angle) * 0.2, 0.55, Math.cos(angle) * 0.2]}
            rotation={[Math.cos(angle) * 0.36, 0, -Math.sin(angle) * 0.36]}
            material={m.frame}
          >
            <cylinderGeometry args={[0.012, 0.016, 1.15, 8]} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.15, 0]} material={m.engine}>
        <boxGeometry args={[0.1, 0.1, 0.1]} />
      </mesh>
      <group position={[0, 1.25, 0]} rotation={[-0.8, 0, 0]}>
        <mesh material={m.tube}>
          <cylinderGeometry args={[0.06, 0.05, 0.95, 20]} />
        </mesh>
        <mesh position={[0, 0.48, 0]} material={m.band}>
          <cylinderGeometry args={[0.065, 0.065, 0.06, 20]} />
        </mesh>
      </group>
    </Placed>
  );
}

/** Planète à anneaux suspendue sous la voûte, qui tourne lentement. */
export function RingedPlanet({ placement }: { placement: DecorPlacement }) {
  const m = materials();
  const { reduceMotion } = useMuseumRuntime();
  const body = useRef<THREE.Mesh>(null);
  const surface = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: gasGiantTexture(),
        emissiveMap: gasGiantTexture(),
        emissive: "#FFFFFF",
        emissiveIntensity: 0.35,
        roughness: 0.9,
      }),
    [],
  );

  useFrame((_, delta) => {
    if (body.current && !reduceMotion) body.current.rotation.y += delta * 0.05;
  });

  return (
    <Placed placement={placement}>
      <group position={[0, 4.75, 0]} rotation={[0.35, 0, 0.2]}>
        <mesh ref={body} material={surface}>
          <sphereGeometry args={[0.55, 40, 24]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.ring}>
          <ringGeometry args={[0.72, 1.05, 64]} />
        </mesh>
      </group>
    </Placed>
  );
}
