"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { PANEL, WALL_H, museumLayout, type RoomLayout } from "./layout";
import { GALLERY } from "./gallery";
import { tour } from "./tour";
import { HALL_ID } from "./views";

/*
 * Éclairage de musée :
 * - une carte d'environnement légère, faite de panneaux lumineux (drei
 *   Lightformer) : les surfaces lisses ont des reflets, sans fichier HDR ;
 * - une ambiance faible, une lumière douce par salle et une dans le hall ;
 * - des spots de plafond dirigés sur les œuvres.
 *
 * Les spots forment un groupe de taille fixe : changer le nombre de lumières
 * obligerait three.js à recompiler tous les matériaux. Ils sont placés sur les
 * œuvres les plus proches du visiteur, dans la salle où il se trouve (ou celle
 * dont il approche la porte), et s'allument en fondu quand ils changent de
 * place. Seuls les premiers portent une ombre, recalculée seulement quand ils
 * bougent.
 */

const SPOT_INTENSITY = 18;
const SPOT_HEIGHT = WALL_H - 0.2; // sur le rail du plafond
const SPOT_FROM_WALL = 1.4; // le rail est à 1,4 m du mur
const SPOT_ANGLE = 0.42;
const SPOT_PENUMBRA = 0.8; // bord très doux
const SPOT_DISTANCE = 9;
const FADE_SECONDS = 0.5;
const REASSIGN_SECONDS = 0.25;
const SHADOW_SIZE = 512;
const HALL_LIGHT_Y = 6.5; // au-dessus de la Terre, au centre du hall
const FILL_HEIGHT = 2.4; // à mi-hauteur : pas de tache brûlée au plafond

type Aim = { id: string; from: THREE.Vector3; to: THREE.Vector3 };

/** Les spots possibles d'une salle : un par œuvre, un pour la borne de quiz. */
function aimsOf(layout: RoomLayout): Aim[] {
  const aims: Aim[] = layout.slots.map((slot) => {
    const { pos, facing } = slot.panel;
    return {
      id: slot.exhibition.id,
      from: new THREE.Vector3(pos.x + facing.x * SPOT_FROM_WALL, SPOT_HEIGHT, pos.z + facing.z * SPOT_FROM_WALL),
      to: new THREE.Vector3(pos.x, PANEL.y, pos.z),
    };
  });
  if (layout.console) {
    const { pos, facing } = layout.console.screen;
    aims.push({
      id: `quiz:${layout.room.id}`,
      from: new THREE.Vector3(pos.x + facing.x * SPOT_FROM_WALL, SPOT_HEIGHT, pos.z + facing.z * SPOT_FROM_WALL),
      to: new THREE.Vector3(pos.x, 1.3, pos.z),
    });
  }
  return aims;
}

const AIMS = new Map(museumLayout.rooms.map((layout) => [layout.room.id, aimsOf(layout)]));

/** La salle à éclairer : celle où l'on est, sinon celle dont la porte est la plus proche. */
function activeRoom(): RoomLayout | null {
  const space = tour.space;
  if (space !== HALL_ID) return museumLayout.rooms.find((layout) => layout.room.id === space) ?? null;
  const { x, z } = tour.position;
  let best: RoomLayout | null = null;
  let bestDistance = Infinity;
  for (const layout of museumLayout.rooms) {
    const d = Math.hypot(layout.door.origin.x - x, layout.door.origin.z - z);
    if (d < bestDistance) {
      bestDistance = d;
      best = layout;
    }
  }
  return best;
}

type Slot = { id: string | null; level: number };

/** Demande un nouveau calcul des ombres à la prochaine image. */
function requestShadows(renderer: THREE.WebGLRenderer): void {
  renderer.shadowMap.needsUpdate = true;
}

/**
 * Répartit les cibles entre les spots en gardant ceux qui sont déjà en place.
 * Les `shadows` premiers spots (avec ombre) vont aux cibles les plus proches.
 */
function assign(current: Slot[], wanted: Aim[], shadows: number): (Aim | null)[] {
  const result: (Aim | null)[] = current.map(() => null);
  const near = wanted.slice(0, shadows);
  const placed = new Set<string>();
  const keep = (from: number, to: number, pool: Aim[]) => {
    for (let i = from; i < to; i++) {
      const aim = pool.find((item) => item.id === current[i].id);
      if (aim && !placed.has(aim.id)) {
        result[i] = aim;
        placed.add(aim.id);
      }
    }
  };
  const fill = (from: number, to: number, pool: Aim[]) => {
    for (const aim of pool) {
      if (placed.has(aim.id)) continue;
      const free = result.findIndex((slot, i) => i >= from && i < to && slot === null);
      if (free === -1) return;
      result[free] = aim;
      placed.add(aim.id);
    }
  };
  keep(0, shadows, near);
  fill(0, shadows, near);
  keep(shadows, current.length, wanted);
  fill(shadows, current.length, wanted);
  fill(0, current.length, wanted);
  return result;
}

type Props = {
  /** Nombre de spots (fixe pendant la visite). */
  spots: number;
  /** Nombre de spots qui portent une ombre (4 à 6 au plus). */
  shadows: number;
};

export function MuseumLighting({ spots, shadows }: Props) {
  const lights = useRef<(THREE.SpotLight | null)[]>([]);
  const fill = useRef<THREE.PointLight>(null);
  const targets = useMemo(() => Array.from({ length: spots }, () => new THREE.Object3D()), [spots]);
  const slots = useRef<Slot[]>(Array.from({ length: spots }, () => ({ id: null, level: 0 })));
  const clock = useRef({ sinceAssign: REASSIGN_SECONDS, elapsed: 0, warmup: 0 });

  useFrame((state, delta) => {
    const timing = clock.current;
    timing.elapsed += delta;
    timing.sinceAssign += delta;

    // Les ombres ne sont recalculées qu'à la demande (la scène est immobile) ;
    // les premières secondes, le temps que tout soit chargé.
    if (timing.elapsed > timing.warmup && timing.warmup < 4) {
      timing.warmup += 0.5;
      requestShadows(state.gl);
    }

    if (timing.sinceAssign >= REASSIGN_SECONDS) {
      timing.sinceAssign = 0;
      const room = activeRoom();
      const { x, z } = tour.position;
      const wanted = [...(room ? (AIMS.get(room.room.id) ?? []) : [])]
        .sort((a, b) => Math.hypot(a.to.x - x, a.to.z - z) - Math.hypot(b.to.x - x, b.to.z - z))
        .slice(0, spots);
      const next = assign(slots.current, wanted, shadows);
      next.forEach((aim, i) => {
        const slot = slots.current[i];
        if ((aim?.id ?? null) === slot.id) return;
        slot.id = aim?.id ?? null;
        slot.level = 0;
        const light = lights.current[i];
        if (light && aim) {
          light.position.copy(aim.from);
          targets[i].position.copy(aim.to);
          targets[i].updateMatrixWorld();
        }
        if (i < shadows) requestShadows(state.gl);
      });
      if (fill.current && room) fill.current.position.set(room.light.x, FILL_HEIGHT, room.light.z);
    }

    slots.current.forEach((slot, i) => {
      const light = lights.current[i];
      if (!light) return;
      slot.level = Math.min(1, slot.level + delta / FADE_SECONDS);
      const eased = slot.level * slot.level * (3 - 2 * slot.level);
      light.intensity = slot.id ? SPOT_INTENSITY * eased : 0;
    });
  });

  return (
    <>
      <Environment resolution={64} frames={1} environmentIntensity={0.45}>
        {/* Panneaux de plafond et murs clairs : ce que reflètent sols et cadres. */}
        <color attach="background" args={["#0d0f14"]} />
        {[-6, -2, 2, 6].map((z) => (
          <Lightformer
            key={z}
            form="rect"
            intensity={2.2}
            color={GALLERY.light}
            position={[0, 5, z]}
            rotation-x={Math.PI / 2}
            scale={[12, 0.8, 1]}
          />
        ))}
        <Lightformer form="rect" intensity={0.5} color={GALLERY.wall} position={[0, 2, -10]} scale={[20, 4, 1]} />
        <Lightformer
          form="rect"
          intensity={0.5}
          color={GALLERY.wall}
          position={[0, 2, 10]}
          rotation-y={Math.PI}
          scale={[20, 4, 1]}
        />
      </Environment>

      <ambientLight intensity={0.08} />
      <hemisphereLight args={["#FFF4E6", "#1A1410", 0.3]} />
      {/* Lumière douce de la salle active, et celle du hall. */}
      <pointLight ref={fill} color={GALLERY.light} intensity={5} distance={18} decay={2} />
      <pointLight position={[0, HALL_LIGHT_Y, 0]} color={GALLERY.light} intensity={140} distance={45} decay={2} />

      {targets.map((target, i) => (
        <group key={i}>
          <primitive object={target} />
          <spotLight
            ref={(light: THREE.SpotLight | null) => {
              lights.current[i] = light;
            }}
            target={target}
            color={GALLERY.light}
            intensity={0}
            angle={SPOT_ANGLE}
            penumbra={SPOT_PENUMBRA}
            distance={SPOT_DISTANCE}
            decay={2}
            castShadow={i < shadows}
            shadow-mapSize={[SHADOW_SIZE, SHADOW_SIZE]}
            shadow-bias={-0.0004}
            shadow-normalBias={0.02}
            shadow-radius={4}
            shadow-camera-near={0.5}
            shadow-camera-far={SPOT_DISTANCE}
          />
        </group>
      ))}
    </>
  );
}
