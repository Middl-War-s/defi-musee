"use client";

import { useEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { Room } from "@/src/types";
import { VITRINE, faceYaw, type VitrineSlot } from "./layout";
import { Block } from "./Block";
import { GALLERY } from "./gallery";
import { applyCrop, coverCrop } from "./textures";

const DOCUMENT = { width: 0.56, height: 0.36, tilt: 0.38 };

/**
 * Vitrine : un socle laqué, une cloche de verre et, posé dessous sur un
 * pupitre incliné, un document d'archive de la salle (son image dans src/data).
 */
export function Vitrine({ room, slot }: { room: Room; slot: VitrineSlot }) {
  const { box } = slot;
  const width = box.maxX - box.minX;
  const depth = box.maxZ - box.minZ;
  const glassY = VITRINE.base + VITRINE.glass / 2;

  return (
    <group>
      <Block box={box} y1={VITRINE.base} color={GALLERY.molding} roughness={0.35} castShadow />
      {room.image && <ArchiveDocument src={room.image} slot={slot} />}
      {/* Verre : très transparent, il ne renvoie que les reflets de l'environnement. */}
      <mesh position={[slot.center.x, glassY, slot.center.z]} renderOrder={2}>
        <boxGeometry args={[width - 0.02, VITRINE.glass, depth - 0.02]} />
        <meshStandardMaterial
          color={GALLERY.glass}
          transparent
          opacity={0.14}
          roughness={0.04}
          metalness={0.2}
          envMapIntensity={2.4}
          depthWrite={false}
        />
      </mesh>
      {/* Arêtes du couvercle. */}
      <Block
        box={{ minX: box.minX + 0.005, maxX: box.maxX - 0.005, minZ: box.minZ + 0.005, maxZ: box.maxZ - 0.005 }}
        y0={VITRINE.base + VITRINE.glass}
        y1={VITRINE.base + VITRINE.glass + 0.015}
        color={GALLERY.metal}
        roughness={0.3}
      />
    </group>
  );
}

function ArchiveDocument({ src, slot }: { src: string; slot: VitrineSlot }) {
  const texture = useTexture(src);
  const map = useMemo(() => {
    const copy = texture.clone();
    const image = copy.image as HTMLImageElement;
    copy.colorSpace = THREE.SRGBColorSpace;
    applyCrop(copy, coverCrop(image.naturalWidth || image.width, image.naturalHeight || image.height, DOCUMENT.width / DOCUMENT.height));
    return copy;
  }, [texture]);
  useEffect(() => () => map.dispose(), [map]);

  return (
    <group position={[slot.center.x, VITRINE.base + 0.09, slot.center.z]} rotation={[0, faceYaw(slot.facing), 0]}>
      {/* Pupitre incliné vers l'allée, puis le document posé dessus. */}
      <group rotation={[-(Math.PI / 2 - DOCUMENT.tilt), 0, 0]}>
        <mesh position={[0, 0, -0.012]} castShadow>
          <boxGeometry args={[DOCUMENT.width + 0.08, DOCUMENT.height + 0.08, 0.02]} />
          <meshStandardMaterial color={GALLERY.plinth} roughness={0.8} />
        </mesh>
        <mesh>
          <planeGeometry args={[DOCUMENT.width, DOCUMENT.height]} />
          <meshStandardMaterial map={map} roughness={0.7} emissive="#FFFFFF" emissiveMap={map} emissiveIntensity={0.25} />
        </mesh>
      </group>
    </group>
  );
}
