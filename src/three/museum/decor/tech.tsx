"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { DecorPlacement } from "./placement";

/*
 * Décor de la salle Technologie : baies de serveurs et postes de travail.
 * LED et écrans fixes (aucun clignotement). Origine au sol contre le mur,
 * face avant (+Z local) vers la salle.
 */

let shared: ReturnType<typeof makeMaterials> | null = null;

function makeMaterials() {
  return {
    cabinet: new THREE.MeshStandardMaterial({ color: "#16181D", roughness: 0.45, metalness: 0.6 }),
    desk: new THREE.MeshStandardMaterial({ color: "#3A3F47", roughness: 0.6 }),
    leg: new THREE.MeshStandardMaterial({ color: "#8A9099", roughness: 0.35, metalness: 0.8 }),
    plastic: new THREE.MeshStandardMaterial({ color: "#1F2228", roughness: 0.6 }),
    fabric: new THREE.MeshStandardMaterial({ color: "#2D3340", roughness: 0.95 }),
  };
}

function materials() {
  if (!shared) shared = makeMaterials();
  return shared;
}

const textures = new Map<string, THREE.CanvasTexture>();

/** Façade de baie : serveurs empilés, petites LED vertes, bleues et à la couleur de la salle. */
function rackTexture(accent: string): THREE.CanvasTexture {
  const key = `rack:${accent}`;
  const cached = textures.get(key);
  if (cached) return cached;
  const element = document.createElement("canvas");
  element.width = 128;
  element.height = 448;
  const ctx = element.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible");
  ctx.fillStyle = "#0c0d10";
  ctx.fillRect(0, 0, 128, 448);
  let seed = accent.length * 97 + 13;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let y = 8; y < 440; y += 16) {
    ctx.fillStyle = "#1c1f25";
    ctx.fillRect(8, y, 112, 13);
    ctx.fillStyle = "#2a2e36";
    for (let x = 40; x < 112; x += 6) ctx.fillRect(x, y + 3, 3, 7);
    const leds = ["#3BE37A", "#3BE37A", "#4C8DFF", accent];
    for (let i = 0; i < 3; i += 1) {
      if (random() > 0.3) {
        ctx.fillStyle = leds[Math.floor(random() * leds.length)];
        ctx.fillRect(12 + i * 7, y + 5, 3, 3);
      }
    }
  }
  const texture = new THREE.CanvasTexture(element);
  texture.colorSpace = THREE.SRGBColorSpace;
  textures.set(key, texture);
  return texture;
}

/** Écran de poste : lignes de code et un graphique, sur fond sombre. */
function screenTexture(variant: number): THREE.CanvasTexture {
  const key = `screen:${variant % 2}`;
  const cached = textures.get(key);
  if (cached) return cached;
  const element = document.createElement("canvas");
  element.width = 256;
  element.height = 160;
  const ctx = element.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible");
  ctx.fillStyle = "#0d1320";
  ctx.fillRect(0, 0, 256, 160);
  if (variant % 2 === 0) {
    const colors = ["#7fb4ff", "#c3a6ff", "#9be3b0", "#d7dde8"];
    for (let i = 0; i < 12; i += 1) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(12 + (i % 3) * 14, 12 + i * 11, 40 + ((i * 37) % 120), 5);
    }
  } else {
    ctx.strokeStyle = "#7fb4ff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 230; x += 10) {
      const y = 110 - Math.sin(x / 30) * 30 - x / 6;
      if (x === 0) ctx.moveTo(14 + x, y);
      else ctx.lineTo(14 + x, y);
    }
    ctx.stroke();
    ctx.fillStyle = "#2a3550";
    for (let i = 0; i < 8; i += 1) ctx.fillRect(18 + i * 28, 140 - i * 6, 18, i * 6 + 6);
  }
  const texture = new THREE.CanvasTexture(element);
  texture.colorSpace = THREE.SRGBColorSpace;
  textures.set(key, texture);
  return texture;
}

function Placed({ placement, children }: { placement: DecorPlacement; children: React.ReactNode }) {
  return (
    <group position={[placement.x, 0, placement.z]} rotation={[0, placement.yaw, 0]}>
      {children}
    </group>
  );
}

/** Baie de serveurs : armoire noire, façade de serveurs aux LED fixes. */
export function ServerRack({ placement, accent }: { placement: DecorPlacement; accent: string }) {
  const m = materials();
  const front = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: rackTexture(accent),
        emissiveMap: rackTexture(accent),
        emissive: "#ffffff",
        emissiveIntensity: 0.9,
        roughness: 0.5,
      }),
    [accent],
  );
  return (
    <Placed placement={placement}>
      <mesh position={[0, 1.0, 0]} material={m.cabinet}>
        <boxGeometry args={[0.6, 2.0, 0.7]} />
      </mesh>
      <mesh position={[0, 1.0, 0.351]} material={front}>
        <planeGeometry args={[0.52, 1.82]} />
      </mesh>
      <mesh position={[0.24, 1.0, 0.36]} material={m.leg}>
        <boxGeometry args={[0.015, 0.3, 0.02]} />
      </mesh>
    </Placed>
  );
}

/** Poste de travail : bureau, deux écrans, clavier et fauteuil. */
export function Workstation({ placement, variant }: { placement: DecorPlacement; variant: number }) {
  const m = materials();
  const screens = useMemo(
    () =>
      [0, 1].map(
        (i) => new THREE.MeshBasicMaterial({ map: screenTexture(variant + i), toneMapped: false }),
      ),
    [variant],
  );
  return (
    <Placed placement={placement}>
      <mesh position={[0, 0.74, -0.1]} material={m.desk}>
        <boxGeometry args={[1.5, 0.04, 0.6]} />
      </mesh>
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 0.36, -0.1]} material={m.leg}>
          <boxGeometry args={[0.04, 0.72, 0.55]} />
        </mesh>
      ))}
      {[-0.3, 0.3].map((x, i) => (
        <group key={x} position={[x, 1.08, -0.3]} rotation={[0, -x * 0.5, 0]}>
          <mesh material={m.plastic}>
            <boxGeometry args={[0.56, 0.34, 0.03]} />
          </mesh>
          <mesh position={[0, 0, 0.016]} material={screens[i]}>
            <planeGeometry args={[0.52, 0.3]} />
          </mesh>
          <mesh position={[0, -0.24, -0.02]} material={m.leg}>
            <boxGeometry args={[0.04, 0.16, 0.04]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.77, 0.05]} material={m.plastic}>
        <boxGeometry args={[0.45, 0.02, 0.14]} />
      </mesh>
      {/* Fauteuil */}
      <group position={[0.1, 0, 0.2]}>
        <mesh position={[0, 0.48, 0]} material={m.fabric}>
          <boxGeometry args={[0.48, 0.08, 0.46]} />
        </mesh>
        <mesh position={[0, 0.8, 0.22]} material={m.fabric}>
          <boxGeometry args={[0.46, 0.56, 0.06]} />
        </mesh>
        <mesh position={[0, 0.24, 0]} material={m.leg}>
          <cylinderGeometry args={[0.025, 0.025, 0.44, 10]} />
        </mesh>
        <mesh position={[0, 0.04, 0]} material={m.plastic}>
          <cylinderGeometry args={[0.28, 0.28, 0.04, 5]} />
        </mesh>
      </group>
    </Placed>
  );
}
