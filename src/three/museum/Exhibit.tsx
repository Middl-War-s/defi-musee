"use client";

import { memo, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { getArchiveLabel, getExhibitionKind } from "@/src/data";
import { PROJECTION_LABEL } from "@/src/features/ui/ProjectionLabel";
import { CARTEL, FRAME, FRAMED, MAT, PANEL, faceYaw, type ExhibitSlot } from "./layout";
import { GALLERY } from "./gallery";
import { FocusFrame } from "./FocusFrame";
import { Halo } from "./Halo";
import { Plaque } from "./Plaque";
import { registerTarget, useMuseumRuntime } from "./runtime";
import { palette } from "./theme";
import { applyCrop, coverCrop, makeDuotone, toTexture, type Rgb } from "./textures";

const ASPECT = PANEL.width / PANEL.height;
const REVEAL_SECONDS = 1;
const REVIVE_MS = 1000;
const HALO_RADIUS = 0.7;
/** Lueur propre de l'image (part de l'éclairage qui ne dépend pas du spot). */
const ARTWORK_GLOW = 0.3;
/** Le cadre est posé contre le mur : son repère local a le mur en z = -WALL_GAP. */
const WALL_GAP = 0.06;
/** L'image est en retrait du bord avant du cadre, comme sous verre. */
const IMAGE_Z = -0.022;
/** Filet lumineux autour de l'image d'une projection. */
const PROJECTION_BORDER = 0.014;

/** Tirage effacé : niveaux de gris pâles, sur papier (ni couleur ni domaine). */
const FADED: { shadow: Rgb; highlight: Rgb; veil: Rgb; veilAmount: number } = {
  shadow: [138, 135, 130],
  highlight: [242, 239, 232],
  veil: [236, 232, 224],
  veilAmount: 0.3,
};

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
 * Une œuvre accrochée au mur : cadre, passe-partout et image, centrée à 1,5 m
 * du sol, avec son cartel à droite (titre, année, source, lus dans src/data).
 * Non découverte, l'image est un tirage pâle et désaturé ; découverte, elle
 * reprend ses couleurs en un fondu.
 *
 * Une projection (avenir imaginé) se distingue : cadre de métal, passe-partout
 * sombre, filet violet lumineux autour de l'image, spot plus froid (Lighting),
 * et la mention « Projection imaginée, pas un fait » en tête du cartel.
 */
export const Exhibit = memo(function Exhibit({ slot, color, discovered, reviving, onOpen }: Props) {
  const group = useRef<THREE.Group>(null);
  const { exhibition, panel } = slot;
  const archive = getArchiveLabel(exhibition.id);
  const projection = getExhibitionKind(exhibition) === "projection";
  const host = sourceHost(exhibition.source);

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
      <Plaque
        cartel
        kicker={projection ? PROJECTION_LABEL : `${archive} · ${exhibition.year}`}
        title={exhibition.title}
        meta={projection ? [exhibition.year, host].filter(Boolean).join(" · ") : host}
        accent={color}
        x={slot.cartel.pos.x}
        y={CARTEL.y}
        z={slot.cartel.pos.z}
        yaw={faceYaw(slot.cartel.facing)}
        width={CARTEL.width}
        height={CARTEL.height}
      />
      <group position={[panel.pos.x, PANEL.y, panel.pos.z]} rotation={[0, faceYaw(panel.facing), 0]}>
        <PictureFrame projection={projection} />
        {exhibition.image ? (
          <Artwork src={exhibition.image} discovered={discovered} reviving={reviving} />
        ) : (
          <Plaque
            kicker={archive}
            title={exhibition.title}
            accent={color}
            x={0}
            y={0}
            z={IMAGE_Z}
            yaw={0}
            width={PANEL.width}
            height={PANEL.height}
          />
        )}
        <FocusFrame
          id={exhibition.id}
          x={0}
          y={0}
          z={0.01}
          yaw={0}
          width={FRAMED.width + 0.04}
          height={FRAMED.height + 0.04}
        />
      </group>
      <Halo id={exhibition.id} x={slot.center.x} z={slot.center.z} radius={HALO_RADIUS} />
    </group>
  );
});

/**
 * L'image : une couche effacée (tirage pâle) en dessous, et la vraie image
 * au-dessus, dont l'opacité monte quand l'exposition est découverte.
 */
function Artwork({ src, discovered, reviving }: { src: string; discovered: boolean; reviving: boolean }) {
  const texture = useTexture(src);
  const { reduceMotion } = useMuseumRuntime();

  const maps = useMemo(() => {
    // Copie : la texture partagée de drei reste intacte.
    const colorMap = texture.clone();
    const image = colorMap.image as HTMLImageElement;
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    const crop = coverCrop(width, height, ASPECT);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    applyCrop(colorMap, crop);
    const faded = toTexture(makeDuotone({ image, width, height, crop, aspect: ASPECT, ...FADED }));
    return { color: colorMap, faded };
  }, [texture]);

  useEffect(
    () => () => {
      maps.color.dispose();
      maps.faded.dispose();
    },
    [maps],
  );

  const colorMesh = useRef<THREE.Mesh>(null);
  const colorMaterial = useRef<THREE.MeshStandardMaterial>(null);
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
      {/* Tirage mat, éclairé par le spot ; une légère lueur propre le garde lisible hors du faisceau. */}
      <mesh position={[0, 0, IMAGE_Z]} receiveShadow>
        <planeGeometry args={[PANEL.width, PANEL.height]} />
        <meshStandardMaterial
          map={maps.faded}
          emissive="#FFFFFF"
          emissiveMap={maps.faded}
          emissiveIntensity={ARTWORK_GLOW * 0.6}
          roughness={0.85}
        />
      </mesh>
      <mesh ref={colorMesh} position={[0, 0, IMAGE_Z + 0.002]} receiveShadow>
        <planeGeometry args={[PANEL.width, PANEL.height]} />
        <meshStandardMaterial
          ref={colorMaterial}
          map={maps.color}
          emissive="#FFFFFF"
          emissiveMap={maps.color}
          emissiveIntensity={ARTWORK_GLOW}
          roughness={0.75}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

/** Domaine d'une source : « unfccc.int » pour « https://unfccc.int/… ». */
function sourceHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** Matériaux des cadres, partagés par toutes les œuvres. */
const FRAME_MATERIALS = {
  wood: new THREE.MeshStandardMaterial({ color: GALLERY.frame, roughness: 0.5 }),
  metal: new THREE.MeshStandardMaterial({ color: GALLERY.metal, roughness: 0.3, metalness: 0.75 }),
  mat: new THREE.MeshStandardMaterial({ color: GALLERY.mat, roughness: 0.95 }),
  projectionMat: new THREE.MeshStandardMaterial({ color: GALLERY.projectionMat, roughness: 0.9 }),
};

/** Quatre baguettes (haut, bas, gauche, droite) autour d'un rectangle intérieur. */
function bars(innerWidth: number, innerHeight: number, bar: number) {
  return [
    { position: [0, innerHeight / 2 + bar / 2] as const, size: [innerWidth + 2 * bar, bar] as const },
    { position: [0, -(innerHeight / 2 + bar / 2)] as const, size: [innerWidth + 2 * bar, bar] as const },
    { position: [-(innerWidth / 2 + bar / 2), 0] as const, size: [bar, innerHeight] as const },
    { position: [innerWidth / 2 + bar / 2, 0] as const, size: [bar, innerHeight] as const },
  ];
}

/**
 * Cadre et passe-partout, dans le repère de l'œuvre (face vers +z, mur en
 * z = -WALL_GAP). Bois et passe-partout clair pour un fait ; métal,
 * passe-partout sombre et filet lumineux pour une projection.
 */
function PictureFrame({ projection }: { projection: boolean }) {
  const matWidth = PANEL.width + 2 * MAT;
  const matHeight = PANEL.height + 2 * MAT;
  const matDepth = WALL_GAP + IMAGE_Z - 0.002;
  const accent2 = palette().accent2;
  const glow = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: accent2,
        emissive: accent2,
        emissiveIntensity: 1.6,
        roughness: 0.4,
        toneMapped: false,
      }),
    [accent2],
  );
  useEffect(() => () => glow.dispose(), [glow]);

  return (
    <>
      <mesh
        position={[0, 0, -WALL_GAP + matDepth / 2]}
        material={projection ? FRAME_MATERIALS.projectionMat : FRAME_MATERIALS.mat}
        receiveShadow
      >
        <boxGeometry args={[matWidth, matHeight, matDepth]} />
      </mesh>
      {bars(matWidth, matHeight, FRAME.width).map((bar, index) => (
        <mesh
          key={index}
          position={[bar.position[0], bar.position[1], -WALL_GAP + FRAME.depth / 2]}
          material={projection ? FRAME_MATERIALS.metal : FRAME_MATERIALS.wood}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[bar.size[0], bar.size[1], FRAME.depth]} />
        </mesh>
      ))}
      {projection &&
        bars(PANEL.width, PANEL.height, PROJECTION_BORDER).map((bar, index) => (
          <mesh key={index} position={[bar.position[0], bar.position[1], IMAGE_Z + 0.001]} material={glow}>
            <planeGeometry args={[bar.size[0], bar.size[1]]} />
          </mesh>
        ))}
    </>
  );
}
