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
/** Verrière : un carré de 5 m au centre du plafond, au-dessus de la sphère. */
const SKYLIGHT = 2.5; // demi-côté
/** Nappe de lumière au sol devant chaque porte : à 2,2 m de la baie, côté hall. */
const POOL_AT = 2.2;
const POOL_RADIUS = 1.7;
/** Intensités du soleil de la verrière et du spot sur la sphère (à régler à l'œil). */
const SUN = 1.8;
const SPOT_GLOBE = 70;
/** Sculpture centrale : la sphère flotte doucement, un anneau tourne autour, la poussière dérive. Très lent. */
const GLOBE_Y = 2.6;
const GLOBE_R = 0.7;
const RING_R = 1.0;
const RING_TILT = 0.5; // rad, écart à l'horizontale
const BOB_M = 0.05; // amplitude du flottement, en mètres
const BOB_PERIOD_S = 14;
const RING_SPEED = 0.15; // rad/s
const DUST_SPIN = 0.02; // rad/s

/** Les objets de lumière et de poussière ne reçoivent pas les clics. */
const noRaycast = () => {};

/** Agrandit un pavé de `d` mètres dans chaque sens : une moulure qui dépasse du mur. */
const grow = (box: Box, d: number): Box => ({
  minX: box.minX - d,
  maxX: box.maxX + d,
  minZ: box.minZ - d,
  maxZ: box.maxZ + d,
});

/** Plafond autour de la verrière : quatre pavés, le centre reste ouvert. */
const CEILING: Box[] = (() => {
  const hall = museumLayout.hallFloor;
  const s = SKYLIGHT;
  return [
    { minX: hall.minX, maxX: hall.maxX, minZ: hall.minZ, maxZ: -s },
    { minX: hall.minX, maxX: hall.maxX, minZ: s, maxZ: hall.maxZ },
    { minX: hall.minX, maxX: -s, minZ: -s, maxZ: s },
    { minX: s, maxX: hall.maxX, minZ: -s, maxZ: s },
  ];
})();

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

/** Poussière dans le faisceau : positions fixes, tirées d'une suite pseudo-aléatoire. */
function dustGeometry(count: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (next() - 0.5) * 4;
    positions[i * 3 + 1] = 1 + next() * 5.5;
    positions[i * 3 + 2] = (next() - 0.5) * 4;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return geometry;
}

/** Dégradé vertical pour le faisceau : opaque sous la verrière, transparent au sol. */
function beamFadeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 128);
    gradient.addColorStop(0, "rgb(255,255,255)");
    gradient.addColorStop(1, "rgb(0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Dégradé radial doux, du blanc chaud vers le transparent : la base des nappes de lumière. */
function glowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,236,210,1)");
    gradient.addColorStop(0.5, "rgba(255,236,210,0.35)");
    gradient.addColorStop(1, "rgba(255,236,210,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Le hall : sol de marbre poli, plafond et murs de plâtre, verrière au centre,
 * colonnes, bancs, comptoir, plan des salles, et une sphère suspendue au-dessus
 * d'un socle. La lumière vient de la verrière (soleil avec ombres), d'un spot
 * sur la sphère et de nappes de lumière peintes devant chaque porte.
 */
export function Hall() {
  const { reduceMotion } = useMuseumRuntime();
  const colors = palette();
  const finishes = useFinishes();
  const globe = useRef<Group>(null);
  const orbit = useRef<Group>(null);
  const dustRef = useRef<THREE.Points>(null);

  const columnShaft = useMemo(() => columnShaftGeometry(), []);
  const beam = useMemo(() => new THREE.CylinderGeometry(1.8, 3.2, HALL_H, 12, 1, true), []);
  const beamFade = useMemo(() => beamFadeTexture(), []);
  const dust = useMemo(() => dustGeometry(70), []);
  const glow = useMemo(() => glowTexture(), []);
  useEffect(() => () => columnShaft.dispose(), [columnShaft]);
  useEffect(() => () => beam.dispose(), [beam]);
  useEffect(() => () => beamFade.dispose(), [beamFade]);
  useEffect(() => () => dust.dispose(), [dust]);
  useEffect(() => () => glow.dispose(), [glow]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (globe.current) {
      globe.current.position.y = GLOBE_Y + (reduceMotion ? 0 : Math.sin((2 * Math.PI * t) / BOB_PERIOD_S) * BOB_M);
    }
    if (reduceMotion) return;
    if (orbit.current) orbit.current.rotation.y += delta * RING_SPEED;
    if (dustRef.current) dustRef.current.rotation.y += delta * DUST_SPIN;
  });

  return (
    <group>
      <Surface box={museumLayout.hallFloor} y1={0.02} finish="sol" materials={finishes} />
      {CEILING.map((box, index) => (
        <Surface key={index} box={box} y0={HALL_H} y1={HALL_H + 0.05} finish="platre" materials={finishes} casts />
      ))}

      {/* Verrière : la lumière du ciel passe par le centre du plafond. */}
      <mesh position={[0, HALL_H + 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[SKYLIGHT * 2, SKYLIGHT * 2]} />
        <meshBasicMaterial color="#dcecff" side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {/* Faisceau subtil sous la verrière : une enveloppe additive, sans ombre. */}
      <mesh geometry={beam} position={[0, HALL_H / 2, 0]} rotation={[0, Math.PI / 4, 0]} raycast={noRaycast}>
        <meshBasicMaterial
          color="#fff1d6"
          transparent
          opacity={0.08}
          alphaMap={beamFade}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <points ref={dustRef} geometry={dust} raycast={noRaycast}>
        <pointsMaterial color="#fff1d6" size={0.04} transparent opacity={0.5} depthWrite={false} toneMapped={false} />
      </points>

      {/* Soleil de la verrière : la seule lumière qui projette des ombres (colonnes, bancs, socle). */}
      <directionalLight
        position={[3, 20, 4]}
        intensity={SUN}
        color="#fff8ef"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-near={1}
        shadow-camera-far={50}
        shadow-bias={-0.0005}
        shadow-radius={3}
      />
      {/* Spot sur la sphère, tombé du plafond : sans ombre, pour rester léger. */}
      <spotLight
        position={[0, HALL_H - 0.25, 0]}
        angle={0.42}
        penumbra={0.8}
        intensity={SPOT_GLOBE}
        color="#fff4e6"
      />
      {/* Nappes de lumière au sol devant chaque porte. */}
      {museumLayout.doors.map((door) => (
        <Pool
          key={door.room.id}
          x={door.origin.x - door.dir.x * POOL_AT}
          z={door.origin.z - door.dir.z * POOL_AT}
          texture={glow}
        />
      ))}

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

      <Surface box={museumLayout.hallPedestal} y1={0.6} finish="marbre" materials={finishes} casts />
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

      {/* La sphère reste au-dessus des yeux (1,65 m) : même avec le flottement, on passe dessous sans la traverser. */}
      <group ref={globe} position={[0, GLOBE_Y, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[GLOBE_R, 48, 32]} />
          <meshStandardMaterial
            color={colors.surface}
            roughness={0.55}
            emissive={colors.accent2}
            emissiveIntensity={0.12}
          />
        </mesh>
        {/* Anneau incliné qui tourne très lentement autour de la sphère. Sans ombre, pour rester léger. */}
        <group ref={orbit}>
          <mesh rotation={[Math.PI / 2 - RING_TILT, 0, 0]} raycast={noRaycast}>
            <torusGeometry args={[RING_R, 0.009, 8, 128]} />
            <meshStandardMaterial color={colors.muted} emissive={colors.muted} emissiveIntensity={0.1} roughness={0.35} metalness={0.6} />
          </mesh>
        </group>
      </group>
      <Block box={{ minX: -0.012, maxX: 0.012, minZ: -0.012, maxZ: 0.012 }} y0={3.3} y1={HALL_H} color={colors.muted} roughness={0.5} />

      {museumLayout.hallBenches.map((box, index) => {
        const wallSide = box.minX < 0 ? box.minX : box.maxX - BENCH_BACK;
        return (
          <group key={index}>
            <Surface box={box} y0={BENCH_H - 0.08} y1={BENCH_H} finish="chene" materials={finishes} casts />
            <Surface
              box={{ ...box, minX: wallSide, maxX: wallSide + BENCH_BACK }}
              y0={BENCH_H}
              y1={BENCH_H + 0.45}
              finish="chene"
              materials={finishes}
              casts
            />
          </group>
        );
      })}

      <Surface box={museumLayout.hallCounter} y1={COUNTER_H - 0.04} finish="platre" materials={finishes} casts />
      <Surface box={museumLayout.hallCounter} y0={COUNTER_H - 0.04} y1={COUNTER_H} finish="chene" materials={finishes} casts />
    </group>
  );
}

/** Nappe de lumière peinte au sol : un disque dégradé, additif, sans ombre ni coût de lumière réelle. */
function Pool({ x, z, texture }: { x: number; z: number; texture: THREE.Texture }) {
  return (
    <mesh position={[x, 0.035, z]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRaycast}>
      <planeGeometry args={[POOL_RADIUS * 2, POOL_RADIUS * 2]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={0.22}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

/** Colonne : pied carré, fût de marbre, chapiteau carré. Le fût est partagé entre les colonnes. */
function Column({ at, shaft, materials }: { at: Vec2; shaft: THREE.CylinderGeometry; materials: Finishes }) {
  const foot: Box = { minX: at.x - 0.5, maxX: at.x + 0.5, minZ: at.z - 0.5, maxZ: at.z + 0.5 };
  return (
    <group>
      <Surface box={foot} y1={0.25} finish="marbre" materials={materials} />
      <mesh geometry={shaft} material={materials.marbre} position={[at.x, HALL_H / 2, at.z]} castShadow />
      <Surface box={foot} y0={HALL_H - 0.3} y1={HALL_H} finish="marbre" materials={materials} />
    </group>
  );
}
