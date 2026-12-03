"use client";

import { memo, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { getArchiveLabel } from "@/src/data";
import { PANEL, PLINTH, faceYaw, type ExhibitSlot, type Pose } from "./layout";
import { Block } from "./Block";
import { FocusFrame } from "./FocusFrame";
import { Halo } from "./Halo";
import { Plaque } from "./Plaque";
import { registerTarget, useMuseumRuntime } from "./runtime";
import { palette } from "./theme";
import { applyCrop, coverCrop, hexToRgb, makeDuotone, mixRgb, toTexture } from "./textures";

const ASPECT = PANEL.width / PANEL.height;
const REVEAL_SECONDS = 0.9;
const REVIVE_MS = 1000;
const HALO_RADIUS = 1.02;

type Props = {
  slot: ExhibitSlot;
  /** Couleur du domaine (la salle). */
  color: string;
  discovered: boolean;
  /** Vrai pendant la « reprise de vie » qui suit la fermeture de la fiche. */
  reviving: boolean;
  onOpen: (id: string) => void;
};

/**
 * Une exposition : un socle, une plaque de titre, et l'image sur un panneau.
 * Non découverte, l'image est effacée (duotone) ; découverte, elle reprend ses
 * couleurs en un fondu. Le groupe entier est cliquable.
 */
export const Exhibit = memo(function Exhibit({ slot, color, discovered, reviving, onOpen }: Props) {
  const group = useRef<THREE.Group>(null);
  const { exhibition } = slot;
  const archive = getArchiveLabel(exhibition.id);

  useEffect(
    () =>
      registerTarget(group.current, {
        id: exhibition.id,
        label: exhibition.title,
        kind: "exhibit",
        stopId: `stop:${exhibition.id}`,
        activate: () => onOpen(exhibition.id),
      }),
    [exhibition.id, exhibition.title, onOpen],
  );

  return (
    <group ref={group}>
      <Block box={slot.plinth} y1={PLINTH.height} color={palette().surface} roughness={0.7} />
      <Plaque
        kicker={archive}
        title={exhibition.title}
        accent={color}
        x={slot.plaque.pos.x}
        y={PLINTH.height / 2}
        z={slot.plaque.pos.z}
        yaw={faceYaw(slot.plaque.facing)}
        width={PLINTH.depth - 0.06}
        height={0.34}
      />
      {exhibition.image ? (
        <Artwork
          src={exhibition.image}
          panel={slot.panel}
          color={color}
          discovered={discovered}
          reviving={reviving}
        />
      ) : (
        <Plaque
          kicker={archive}
          title={exhibition.title}
          accent={color}
          x={slot.panel.pos.x}
          y={PANEL.y}
          z={slot.panel.pos.z}
          yaw={faceYaw(slot.panel.facing)}
          width={PANEL.width}
          height={PANEL.height}
        />
      )}
      <Halo id={exhibition.id} x={slot.center.x} z={slot.center.z} radius={HALO_RADIUS} />
      <FocusFrame
        id={exhibition.id}
        x={slot.panel.pos.x + slot.panel.facing.x * 0.03}
        y={PANEL.y}
        z={slot.panel.pos.z + slot.panel.facing.z * 0.03}
        yaw={faceYaw(slot.panel.facing)}
        width={PANEL.width}
        height={PANEL.height}
      />
    </group>
  );
});

type ArtworkProps = {
  src: string;
  panel: Pose;
  color: string;
  discovered: boolean;
  reviving: boolean;
};

/**
 * Le panneau d'image : une couche effacée (duotone) en dessous, et la vraie
 * image au-dessus, dont l'opacité monte quand l'exposition est découverte.
 */
function Artwork({ src, panel, color, discovered, reviving }: ArtworkProps) {
  const texture = useTexture(src);
  const { reduceMotion } = useMuseumRuntime();
  const yaw = faceYaw(panel.facing);

  const maps = useMemo(() => {
    const colors = palette();
    // Copie : la texture partagée de drei reste intacte.
    const colorMap = texture.clone();
    const image = colorMap.image as HTMLImageElement;
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    const crop = coverCrop(width, height, ASPECT);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    applyCrop(colorMap, crop);

    const duotone = toTexture(
      makeDuotone({
        image,
        width,
        height,
        crop,
        aspect: ASPECT,
        shadow: hexToRgb(colors.bg),
        // Teinte adoucie vers le gris-bleu : le souvenir est pâle, pas saturé.
        highlight: mixRgb(hexToRgb(color), hexToRgb(colors.muted), 0.35),
        veil: hexToRgb(colors.bg),
        veilAmount: 0.4,
      }),
    );
    return { color: colorMap, duotone };
  }, [texture, color]);

  useEffect(
    () => () => {
      maps.color.dispose();
      maps.duotone.dispose();
    },
    [maps],
  );

  const colorMesh = useRef<THREE.Mesh>(null);
  const colorMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const reveal = useRef(-1);
  const reviveAt = useRef(-Infinity);

  useEffect(() => {
    if (reviving) reviveAt.current = performance.now();
  }, [reviving]);

  useFrame((_, delta) => {
    const target = discovered ? 1 : 0;
    if (reveal.current < 0 || reduceMotion) {
      reveal.current = target;
    } else {
      const step = delta / REVEAL_SECONDS;
      const gap = target - reveal.current;
      reveal.current += Math.sign(gap) * Math.min(Math.abs(gap), step);
    }

    const eased = reveal.current * reveal.current * (3 - 2 * reveal.current);
    const elapsed = performance.now() - reviveAt.current;
    const pulse = !reduceMotion && elapsed < REVIVE_MS ? Math.sin((Math.PI * elapsed) / REVIVE_MS) : 0;

    const material = colorMaterial.current;
    if (material) {
      material.opacity = eased;
      material.color.setScalar(1 + 0.4 * pulse);
    }
    if (colorMesh.current) colorMesh.current.visible = eased > 0.002;
  });

  return (
    <>
      <mesh position={[panel.pos.x, PANEL.y, panel.pos.z]} rotation={[0, yaw, 0]}>
        <planeGeometry args={[PANEL.width, PANEL.height]} />
        <meshBasicMaterial map={maps.duotone} toneMapped={false} />
      </mesh>
      <mesh
        ref={colorMesh}
        position={[
          panel.pos.x + panel.facing.x * 0.004,
          PANEL.y,
          panel.pos.z + panel.facing.z * 0.004,
        ]}
        rotation={[0, yaw, 0]}
      >
        <planeGeometry args={[PANEL.width, PANEL.height]} />
        <meshBasicMaterial
          ref={colorMaterial}
          map={maps.color}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}
