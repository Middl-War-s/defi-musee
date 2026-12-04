"use client";

import { memo, Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { getArchiveLabel } from "@/src/data";
import { CARTEL, FRAME, PANEL, faceYaw, type ExhibitSlot, type Pose } from "./layout";
import { GALLERY } from "./gallery";
import { FocusFrame } from "./FocusFrame";
import { Halo } from "./Halo";
import { Plaque } from "./Plaque";
import { registerTarget, useMuseumRuntime } from "./runtime";
import { palette } from "./theme";
import { coverCanvas, coverCrop, hexToRgb, makeDuotone, mixRgb, toTexture, type Crop } from "./textures";

const ASPECT = PANEL.width / PANEL.height;
/** Largeur de la copie de l'image sur le panneau, en pixels : assez pour 1,5 m à l'écran. */
const PICTURE_WIDTH = 768;
const WHOLE: Crop = { sx: 0, sy: 0, sw: 1, sh: 1 };
/** Fondu d'arrivée d'une image qui se charge après l'ouverture du musée. */
const ARRIVE_SECONDS = 0.6;
const REVEAL_SECONDS = 1;
/** Opacité de l'image effacée : un peu transparente, le mur se devine dessous. */
const UNSEEN_OPACITY = 0.85;
const REVIVE_MS = 1000;
const HALO_RADIUS = 0.7;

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
      <Plaque
        cartel
        kicker={`${archive} · ${exhibition.year}`}
        title={exhibition.title}
        meta={sourceHost(exhibition.source)}
        accent={color}
        x={slot.cartel.pos.x}
        y={CARTEL.y}
        z={slot.cartel.pos.z}
        yaw={faceYaw(slot.cartel.facing)}
        width={CARTEL.width}
        height={CARTEL.height}
      />
      <SpotWash panel={slot.panel} />
      <PictureFrame panel={slot.panel} />
      {exhibition.image ? (
        <>
          {/* Le panneau est là dès l'ouverture ; l'image arrive sans bloquer le reste du musée. */}
          <mesh
            position={[
              slot.panel.pos.x - slot.panel.facing.x * 0.003,
              PANEL.y,
              slot.panel.pos.z - slot.panel.facing.z * 0.003,
            ]}
            rotation={[0, faceYaw(slot.panel.facing), 0]}
          >
            <planeGeometry args={[PANEL.width, PANEL.height]} />
            <meshBasicMaterial color={palette().surface} toneMapped={false} />
          </mesh>
          <Suspense fallback={null}>
            <Artwork
              src={exhibition.image}
              panel={slot.panel}
              color={color}
              discovered={discovered}
              reviving={reviving}
            />
          </Suspense>
        </>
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
        width={PANEL.width + 2 * FRAME.width + 0.08}
        height={PANEL.height + 2 * FRAME.width + 0.08}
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
    const image = texture.image as HTMLImageElement;
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    const crop = coverCrop(width, height, ASPECT);
    // Copie réduite et recadrée : la carte de couleur ne monte pas l'image pleine taille au GPU.
    const picture = coverCanvas(image, crop, width, height, PICTURE_WIDTH, ASPECT);

    const duotone = toTexture(
      makeDuotone({
        image: picture,
        width: picture.width,
        height: picture.height,
        crop: WHOLE,
        aspect: ASPECT,
        shadow: hexToRgb(colors.bg),
        // Teinte adoucie vers le gris-bleu : le souvenir est pâle, pas saturé.
        highlight: mixRgb(hexToRgb(color), hexToRgb(colors.muted), 0.35),
        veil: hexToRgb(colors.bg),
        veilAmount: 0.4,
      }),
    );
    return { color: toTexture(picture), duotone };
  }, [texture, color]);

  useEffect(
    () => () => {
      maps.color.dispose();
      maps.duotone.dispose();
    },
    [maps],
  );

  const duotoneMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const colorMesh = useRef<THREE.Mesh>(null);
  const colorMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const reveal = useRef(-1);
  const reviveAt = useRef(-Infinity);
  // Le composant n'est monté qu'une fois l'image arrivée : son fondu d'entrée part de là.
  const arrival = useRef(0);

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
    arrival.current = reduceMotion ? 1 : Math.min(1, arrival.current + delta / ARRIVE_SECONDS);

    const eased = reveal.current * reveal.current * (3 - 2 * reveal.current);
    const elapsed = performance.now() - reviveAt.current;
    const pulse = !reduceMotion && elapsed < REVIVE_MS ? Math.sin((Math.PI * elapsed) / REVIVE_MS) : 0;

    const effaced = duotoneMaterial.current;
    if (effaced) effaced.opacity = (UNSEEN_OPACITY + (1 - UNSEEN_OPACITY) * eased) * arrival.current;

    const material = colorMaterial.current;
    if (material) {
      material.opacity = eased * arrival.current;
      material.color.setScalar(1 + 0.4 * pulse);
    }
    if (colorMesh.current) colorMesh.current.visible = eased > 0.002;
  });

  return (
    <>
      <mesh position={[panel.pos.x, PANEL.y, panel.pos.z]} rotation={[0, yaw, 0]}>
        <planeGeometry args={[PANEL.width, PANEL.height]} />
        <meshBasicMaterial
          ref={duotoneMaterial}
          map={maps.duotone}
          transparent
          opacity={UNSEEN_OPACITY}
          toneMapped={false}
        />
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

/** Domaine d'une source : « unfccc.int » pour « https://unfccc.int/… ». */
function sourceHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

// Le cadre a toujours les mêmes dimensions : ses quatre baguettes sont fondues en une seule
// géométrie, créée une fois, et un seul matériau. Chaque cadre est donc un seul appel de dessin.
let frameGeometry: THREE.BufferGeometry | null = null;
let frameMaterial: THREE.MeshStandardMaterial | null = null;

function getFrameGeometry(): THREE.BufferGeometry {
  if (!frameGeometry) {
    const bar = FRAME.width;
    const horizontal = PANEL.width + 2 * bar;
    const vertical = PANEL.height + 2 * bar;
    const parts = [
      new THREE.BoxGeometry(horizontal, bar, FRAME.depth).translate(0, PANEL.height / 2 + bar / 2, 0),
      new THREE.BoxGeometry(horizontal, bar, FRAME.depth).translate(0, -(PANEL.height / 2 + bar / 2), 0),
      new THREE.BoxGeometry(bar, vertical, FRAME.depth).translate(-(PANEL.width / 2 + bar / 2), 0, 0),
      new THREE.BoxGeometry(bar, vertical, FRAME.depth).translate(PANEL.width / 2 + bar / 2, 0, 0),
    ];
    frameGeometry = mergeGeometries(parts);
    parts.forEach((part) => part.dispose());
  }
  return frameGeometry;
}

function getFrameMaterial(): THREE.MeshStandardMaterial {
  if (!frameMaterial) frameMaterial = new THREE.MeshStandardMaterial({ color: GALLERY.frame, roughness: 0.5 });
  return frameMaterial;
}

/** Cadre en bois : quatre baguettes autour du tableau, côté salle. */
function PictureFrame({ panel }: { panel: Pose }) {
  const yaw = faceYaw(panel.facing);
  const offset = FRAME.depth / 2 - 0.005;
  return (
    <mesh
      geometry={getFrameGeometry()}
      material={getFrameMaterial()}
      dispose={null}
      position={[panel.pos.x + panel.facing.x * offset, PANEL.y, panel.pos.z + panel.facing.z * offset]}
      rotation={[0, yaw, 0]}
    />
  );
}

let washTexture: THREE.CanvasTexture | null = null;

/** Tache de lumière d'un spot, dessinée une fois : un dégradé radial chaud. */
function getWash(): THREE.CanvasTexture {
  if (!washTexture) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      gradient.addColorStop(0, "rgba(255, 241, 220, 1)");
      gradient.addColorStop(1, "rgba(255, 241, 220, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 256, 256);
    }
    washTexture = toTexture(canvas);
  }
  return washTexture;
}

/**
 * Éclairage d'accrochage : une tache douce sur le mur, au-dessus du tableau.
 * Simule un spot de plafond sans ajouter de lumière dynamique.
 */
function SpotWash({ panel }: { panel: Pose }) {
  const yaw = faceYaw(panel.facing);
  return (
    <mesh
      position={[panel.pos.x + panel.facing.x * 0.01, 2.9, panel.pos.z + panel.facing.z * 0.01]}
      rotation={[0, yaw, 0]}
    >
      <planeGeometry args={[2.2, 1.6]} />
      <meshBasicMaterial
        map={getWash()}
        transparent
        opacity={0.15}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}
