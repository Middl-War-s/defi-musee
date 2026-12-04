"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Room } from "@/src/types";
import { speak } from "@/src/lib/guide";
import { useGuideStore } from "@/src/stores/guide";
import { faceYaw, type GuideSlot } from "./layout";
import { GALLERY } from "./gallery";
import { useMuseumHud } from "./hudStore";
import { FocusFrame } from "./FocusFrame";
import { Plaque } from "./Plaque";
import { registerTarget, useMuseumRuntime } from "./runtime";
import { entryStopId, guideTargetId } from "./views";

/** En dessous de cette distance (m), le guide tourne la tête vers le visiteur. */
const NOTICE_RADIUS = 6;
/** Amplitude et vitesse du flottement, en mètres et radians par seconde. */
const BOB_HEIGHT = 0.035;
const BOB_SPEED = 0.9;
/** Vitesse de rotation de la tête, en tours d'échelle par seconde. */
const TURN_SPEED = 3;
/** Lueur de la bande : au repos, puis pendant que le guide parle (sous-titre affiché). */
const GLOW_IDLE = 0.9;
const GLOW_SPEAKING = 1.8;
const GLOW_PULSE_SPEED = 9;

type Props = {
  room: Room;
  slot: GuideSlot;
  /** Ouvre le menu du guide de cette salle (voir app/musee/GuideMenu.tsx). */
  onOpen: (roomId: string) => void;
};

/**
 * Guide de salle : un petit personnage compact, une sphère et un anneau à la
 * couleur du domaine, deux yeux lumineux et une plaque au nom du guide.
 * Il flotte doucement, n'a aucune collision (il ne bloque jamais le passage) et
 * tourne la tête vers le visiteur quand il approche. Le texte vient de src/data.
 *
 * C'est une cible : on le vise au clavier (Tab depuis l'entrée) ou à la souris.
 * L'activer répète l'introduction et ouvre le menu du guide.
 */
export function Guide({ room, slot, onOpen }: Props) {
  const root = useRef<THREE.Group>(null);
  const bob = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const { reduceMotion } = useMuseumRuntime();
  const parts = useGuideParts(room.color);
  // Yaw de repos : la tête regarde la porte. Le visage est tourné vers +Z.
  const idleYaw = Math.atan2(slot.idle.x, slot.idle.z);
  // Le guide « parle » tant qu'un sous-titre est affiché. Lu hors rendu : pas de redessin à chaque changement.
  const speaking = useRef(false);
  const band = useRef<THREE.MeshStandardMaterial>(null);
  const targetId = guideTargetId(room.id);

  useEffect(() => {
    speaking.current = useGuideStore.getState().subtitle !== null;
    return useGuideStore.subscribe((state) => {
      speaking.current = state.subtitle !== null;
    });
  }, []);

  useEffect(
    () =>
      registerTarget(root.current, {
        id: targetId,
        label: room.guideName,
        kind: "guide",
        stopId: entryStopId(room.id),
        activate: () => {
          useMuseumHud.getState().markGuideHintSeen();
          speak(room.guideIntro);
          onOpen(room.id);
        },
      }),
    [targetId, room.id, room.guideName, room.guideIntro, onOpen],
  );

  useFrame((state, delta) => {
    const headGroup = head.current;
    const bobGroup = bob.current;
    if (!headGroup || !bobGroup) return;

    const glow = band.current;
    if (glow) {
      if (!speaking.current) {
        glow.emissiveIntensity = GLOW_IDLE;
      } else if (reduceMotion) {
        glow.emissiveIntensity = GLOW_SPEAKING;
      } else {
        const pulse = 0.75 + 0.25 * Math.sin(state.clock.elapsedTime * GLOW_PULSE_SPEED);
        glow.emissiveIntensity = GLOW_SPEAKING * pulse;
      }
    }

    const dx = state.camera.position.x - slot.pos.x;
    const dz = state.camera.position.z - slot.pos.z;
    const near = Math.hypot(dx, dz) < NOTICE_RADIUS;
    const target = near ? Math.atan2(dx, dz) : idleYaw;
    // Écart le plus court entre la tête et sa cible, dans [-π, π].
    const gap = Math.atan2(Math.sin(target - headGroup.rotation.y), Math.cos(target - headGroup.rotation.y));
    headGroup.rotation.y += reduceMotion ? gap : gap * Math.min(1, delta * TURN_SPEED);

    bobGroup.position.y = reduceMotion ? 0 : Math.sin(state.clock.elapsedTime * BOB_SPEED) * BOB_HEIGHT;
  });

  return (
    <group ref={root} position={[slot.pos.x, 0, slot.pos.z]}>
      {/* Contour visible quand le guide est visé : il fait face au visiteur, à l'entrée. */}
      <FocusFrame
        id={targetId}
        x={0}
        y={0.95}
        z={0}
        yaw={faceYaw(slot.idle)}
        width={0.72}
        height={1.9}
      />
      <group ref={bob}>
        <group ref={head} rotation={[0, idleYaw, 0]}>
          <mesh geometry={parts.body} material={parts.shell} position={[0, 1.15, 0]} castShadow />
          <mesh geometry={parts.ring} position={[0, 1.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial
              ref={band}
              color={room.color}
              emissive={room.color}
              emissiveIntensity={GLOW_IDLE}
              roughness={0.3}
            />
          </mesh>
          <mesh geometry={parts.eye} material={parts.light} position={[-0.075, 1.2, 0.18]} />
          <mesh geometry={parts.eye} material={parts.light} position={[0.075, 1.2, 0.18]} />
          <Plaque
            kicker={room.name}
            title={room.guideName}
            accent={room.color}
            x={0}
            y={1.62}
            z={0}
            yaw={0}
            width={0.56}
            height={0.16}
          />
        </group>
      </group>
    </group>
  );
}

/** Géométries et matériaux du guide, créés une fois par salle et libérés au démontage. */
function useGuideParts(color: string) {
  const parts = useMemo(
    () => ({
      body: new THREE.SphereGeometry(0.2, 20, 14),
      ring: new THREE.TorusGeometry(0.32, 0.016, 8, 40),
      eye: new THREE.SphereGeometry(0.032, 10, 8),
      shell: new THREE.MeshStandardMaterial({
        color: GALLERY.cartelPanel,
        roughness: 0.4,
        emissive: color,
        emissiveIntensity: 0.25,
      }),
      light: new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }),
    }),
    [color],
  );

  useEffect(
    () => () => {
      parts.body.dispose();
      parts.ring.dispose();
      parts.eye.dispose();
      parts.shell.dispose();
      parts.light.dispose();
    },
    [parts],
  );

  return parts;
}
