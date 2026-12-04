"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { WALL_H, WALL_T, type Box, type RoomLayout } from "../layout";
import type { RoomTheme, SurfaceSpec } from "../roomTheme";
import { ROOM_FACE, at, boxOf, frameOf } from "./placement";
import { patternTexture, starTexture, starTextureFor } from "./surfaces";

/** Pavé texturé : la texture se répète selon la taille réelle de la surface. */
function Slab({
  box,
  y0,
  y1,
  spec,
  vertical = false,
}: {
  box: Box;
  y0: number;
  y1: number;
  spec: SurfaceSpec;
  /** Mur : la texture suit la longueur et la hauteur (faces verticales). */
  vertical?: boolean;
}) {
  const width = box.maxX - box.minX;
  const length = box.maxZ - box.minZ;
  const repeatU = vertical ? Math.max(width, length) : width;
  const repeatV = vertical ? y1 - y0 : length;
  const map = useMemo(
    () => (spec.pattern ? patternTexture(spec.pattern, repeatU, repeatV) : null),
    [spec.pattern, repeatU, repeatV],
  );
  return (
    <mesh position={[(box.minX + box.maxX) / 2, (y0 + y1) / 2, (box.minZ + box.maxZ) / 2]}>
      <boxGeometry args={[width, y1 - y0, length]} />
      <meshStandardMaterial
        color={spec.color}
        roughness={spec.roughness}
        metalness={spec.metalness ?? 0}
        map={map}
      />
    </mesh>
  );
}

const PANEL_STEP = 2.4;
const PANEL_U = 1.8;
const panelGeometry = new THREE.BoxGeometry(0.6, 0.02, 1.2);
const panelMaterial = new THREE.MeshBasicMaterial({ color: "#F5FAFF", toneMapped: false });

/** Dalles lumineuses encastrées au plafond, de part et d'autre de l'axe (une seule instance GPU). */
function CeilingPanels({ layout }: { layout: RoomLayout }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const rows = Math.max(1, Math.floor((layout.depth - 1) / PANEL_STEP));
  const count = rows * 2;

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const frame = frameOf(layout);
    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      Math.atan2(frame.dir.x, frame.dir.z),
    );
    const scale = new THREE.Vector3(1, 1, 1);
    let i = 0;
    for (let row = 0; row < rows; row += 1) {
      const v = (layout.depth - (rows - 1) * PANEL_STEP) / 2 + row * PANEL_STEP;
      for (const u of [-PANEL_U, PANEL_U]) {
        const p = at(frame, u, v);
        // Le rectangle est long dans l'axe de la salle.
        matrix.compose(new THREE.Vector3(p.x, WALL_H - 0.005, p.z), rotation, scale);
        mesh.current.setMatrixAt(i, matrix);
        i += 1;
      }
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [layout, rows]);

  return <instancedMesh ref={mesh} args={[panelGeometry, panelMaterial, count]} />;
}

const VAULT_HALF = 4.5; // la voûte s'appuie sur l'axe des murs latéraux
const VAULT_RISE = 1.4; // flèche : le sommet est à WALL_H + 1,4 m
const VAULT_R = (VAULT_HALF ** 2 + VAULT_RISE ** 2) / (2 * VAULT_RISE);
const VAULT_CY = WALL_H + VAULT_RISE - VAULT_R; // hauteur de l'axe du cylindre
const VAULT_HALF_ANGLE = Math.asin(VAULT_HALF / VAULT_R);
const VAULT_ARC = 2 * VAULT_R * VAULT_HALF_ANGLE;

/** Profil de la voûte (segment de cercle), pour fermer l'avant et le fond. */
function vaultCap(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-VAULT_HALF, WALL_H);
  shape.absarc(0, VAULT_CY, VAULT_R, Math.PI / 2 + VAULT_HALF_ANGLE, Math.PI / 2 - VAULT_HALF_ANGLE, true);
  shape.lineTo(-VAULT_HALF, WALL_H);
  return new THREE.ShapeGeometry(shape, 24);
}

/**
 * Voûte de planétarium : un berceau surbaissé posé sur les murs, ciel étoilé
 * à l'intérieur, toit sombre à l'extérieur (vu depuis le hall).
 */
function StarVault({ layout }: { layout: RoomLayout }) {
  const { door, depth } = layout;
  const yaw = Math.atan2(door.dir.x, door.dir.z);
  const parts = useMemo(() => {
    const shell = new THREE.CylinderGeometry(
      VAULT_R,
      VAULT_R,
      depth,
      32,
      1,
      true,
      Math.PI - VAULT_HALF_ANGLE,
      2 * VAULT_HALF_ANGLE,
    );
    // Axe du cylindre dans la profondeur de la salle (z local de 0 à depth).
    shell.rotateX(Math.PI / 2);
    shell.translate(0, VAULT_CY, depth / 2);
    const skyMaterial = new THREE.MeshBasicMaterial({
      map: starTextureFor(VAULT_ARC, depth),
      side: THREE.BackSide,
      toneMapped: false,
    });
    const capMap = starTexture().clone();
    capMap.repeat.set(1 / 8, 1 / 8);
    capMap.needsUpdate = true;
    const capMaterial = new THREE.MeshBasicMaterial({ map: capMap, side: THREE.DoubleSide, toneMapped: false });
    const roofMaterial = new THREE.MeshStandardMaterial({ color: "#1B2030", roughness: 0.9, side: THREE.FrontSide });
    return { shell, cap: vaultCap(), skyMaterial, capMaterial, roofMaterial };
  }, [depth]);

  return (
    <group position={[door.origin.x, 0, door.origin.z]} rotation={[0, yaw, 0]}>
      <mesh geometry={parts.shell} material={parts.skyMaterial} />
      <mesh geometry={parts.shell} material={parts.roofMaterial} />
      <mesh geometry={parts.cap} material={parts.capMaterial} />
      <mesh geometry={parts.cap} material={parts.capMaterial} position={[0, 0, depth]} />
    </group>
  );
}

const TRAY_U = 2.6;
const TRAY_Y = WALL_H - 0.4;

/**
 * Deux chemins de câbles suspendus le long de la salle (au-dessus des points de
 * vue, hors champ des œuvres), avec leurs câbles et un liseré lumineux dessous.
 */
function CableTrays({ layout }: { layout: RoomLayout }) {
  const { door, depth } = layout;
  const yaw = Math.atan2(door.dir.x, door.dir.z);
  const accent = layout.room.color;
  const m = useMemo(
    () => ({
      tray: new THREE.MeshStandardMaterial({ color: "#8A9099", roughness: 0.4, metalness: 0.8 }),
      cable: new THREE.MeshStandardMaterial({ color: "#2B3140", roughness: 0.7 }),
      cableBlue: new THREE.MeshStandardMaterial({ color: "#2F4A7A", roughness: 0.7 }),
      glow: new THREE.MeshBasicMaterial({ color: accent, toneMapped: false }),
    }),
    [accent],
  );
  const length = depth - 0.6;
  return (
    <group position={[door.origin.x, 0, door.origin.z]} rotation={[0, yaw, 0]}>
      {[-TRAY_U, TRAY_U].map((x) => (
        <group key={x} position={[x, TRAY_Y, 0.3 + length / 2]}>
          <mesh material={m.tray}>
            <boxGeometry args={[0.36, 0.02, length]} />
          </mesh>
          {[-0.18, 0.18].map((dx) => (
            <mesh key={dx} position={[dx, 0.05, 0]} material={m.tray}>
              <boxGeometry args={[0.015, 0.1, length]} />
            </mesh>
          ))}
          {[-0.08, 0, 0.08].map((dx, i) => (
            <mesh key={dx} position={[dx, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} material={i === 1 ? m.cableBlue : m.cable}>
              <cylinderGeometry args={[0.035, 0.035, length, 8]} />
            </mesh>
          ))}
          <mesh position={[0, -0.015, 0]} material={m.glow}>
            <boxGeometry args={[0.03, 0.008, length]} />
          </mesh>
          {/* Suspentes */}
          {Array.from({ length: Math.floor(length / 3) + 1 }, (_, i) => (
            <mesh key={i} position={[0, (WALL_H - TRAY_Y) / 2, -length / 2 + i * 3]} material={m.tray}>
              <cylinderGeometry args={[0.008, 0.008, WALL_H - TRAY_Y, 6]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

const BEAM_STEP = 1.5;

/**
 * Verrière : le plafond devient un vitrage clair et lumineux (la lumière du
 * jour), porté par des poutres de bois en travers et deux longerons.
 */
function GlassRoof({ layout }: { layout: RoomLayout }) {
  const { door, depth } = layout;
  const yaw = Math.atan2(door.dir.x, door.dir.z);
  const m = useMemo(
    () => ({
      sky: new THREE.MeshBasicMaterial({ color: "#E4F0F4", toneMapped: false }),
      wood: new THREE.MeshStandardMaterial({ color: "#B08A5E", roughness: 0.7 }),
    }),
    [],
  );
  const beams = Math.floor(depth / BEAM_STEP);
  const width = 2 * ROOM_FACE;
  return (
    <group position={[door.origin.x, 0, door.origin.z]} rotation={[0, yaw, 0]}>
      <mesh position={[0, WALL_H + 0.06, depth / 2]} rotation={[Math.PI / 2, 0, 0]} material={m.sky}>
        <planeGeometry args={[width, depth]} />
      </mesh>
      {Array.from({ length: beams }, (_, i) => (
        <mesh key={i} position={[0, WALL_H - 0.08, (i + 0.5) * BEAM_STEP]} material={m.wood}>
          <boxGeometry args={[width, 0.16, 0.1]} />
        </mesh>
      ))}
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} position={[x, WALL_H - 0.04, depth / 2]} material={m.wood}>
          <boxGeometry args={[0.08, 0.08, depth]} />
        </mesh>
      ))}
    </group>
  );
}

/** Plinthes au pied des murs (latéraux et fond). */
function Skirting({ layout, color }: { layout: RoomLayout; color: string }) {
  const frame = frameOf(layout);
  const back = layout.depth - WALL_T / 2;
  const t = 0.02;
  const boxes = [
    boxOf(frame, -ROOM_FACE, -ROOM_FACE + t, 0, back),
    boxOf(frame, ROOM_FACE - t, ROOM_FACE, 0, back),
    boxOf(frame, -ROOM_FACE, ROOM_FACE, back - t, back),
  ];
  return (
    <>
      {boxes.map((box, i) => (
        <Slab key={i} box={box} y0={0} y1={0.12} spec={{ color, roughness: 0.5 }} />
      ))}
    </>
  );
}

/**
 * L'enveloppe d'une salle selon son thème : sol, bande au sol, murs, plafond,
 * plinthes, dalles lumineuses et lampes. Les volumes sont ceux du plan
 * (layout.ts) : la navigation ne change pas.
 */
export function RoomShell({ layout, theme }: { layout: RoomLayout; theme: RoomTheme }) {
  const frame = frameOf(layout);
  const runner = boxOf(frame, -theme.runner.halfWidth, theme.runner.halfWidth, 0, layout.depth);
  // Une lampe d'ambiance par salle : les spots des œuvres viennent de Lighting.tsx,
  // et chaque lumière en plus coûte sur tout l'écran.
  const count = 1;
  const lamps = Array.from({ length: count }, (_, i) => at(frame, 0, (layout.depth * (i + 0.5)) / count));

  return (
    <group>
      <Slab box={layout.floor} y0={0} y1={0.02} spec={theme.floor} />
      <Slab
        box={runner}
        y0={0.02}
        y1={0.03}
        spec={{ color: theme.runner.color, roughness: theme.runner.roughness }}
      />
      {layout.walls.map((box, index) => (
        <Slab key={index} box={box} y0={0} y1={WALL_H} spec={theme.walls} vertical />
      ))}
      {theme.starVault ? (
        <StarVault layout={layout} />
      ) : theme.glassRoof ? null : (
        <Slab box={layout.floor} y0={WALL_H} y1={WALL_H + 0.05} spec={theme.ceiling} />
      )}
      {theme.skirting && <Skirting layout={layout} color={theme.skirting} />}
      {theme.ceilingPanels && <CeilingPanels layout={layout} />}
      {theme.cableTrays && <CableTrays layout={layout} />}
      {theme.glassRoof && <GlassRoof layout={layout} />}
      {lamps.map((p, i) => (
        <pointLight
          key={i}
          position={[p.x, theme.lighting.height, p.z]}
          color={theme.lighting.color}
          intensity={theme.lighting.intensity}
          distance={theme.lighting.distance}
          decay={2}
        />
      ))}
    </group>
  );
}
