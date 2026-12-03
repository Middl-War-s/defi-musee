"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, MeshBasicMaterial } from "three";
import { useMuseumHud } from "./hudStore";
import { useMuseumRuntime } from "./runtime";
import { useTour } from "./tour";
import { palette } from "./theme";

type Props = { id: string; x: number; z: number; radius: number };

/**
 * Halo cyan posé au sol autour d'un élément. Il apparaît quand le pointeur le
 * survole ou quand le point de vue le vise.
 */
export function Halo({ id, x, z, radius }: Props) {
  const { reduceMotion } = useMuseumRuntime();
  const color = palette().accent;
  const group = useRef<Group>(null);
  const ringMaterial = useRef<MeshBasicMaterial>(null);
  const discMaterial = useRef<MeshBasicMaterial>(null);
  const strength = useRef(0);

  useFrame((state, delta) => {
    const hovered = useMuseumHud.getState().hover?.id === id;
    const focused = useTour.getState().focus?.id === id;
    const target = hovered || focused ? 1 : 0;
    strength.current = reduceMotion
      ? target
      : strength.current + (target - strength.current) * Math.min(1, delta * 12);

    if (group.current) group.current.visible = strength.current > 0.01;
    const pulse = reduceMotion ? 1 : 0.85 + 0.15 * Math.sin(state.clock.elapsedTime * 4);
    if (ringMaterial.current) ringMaterial.current.opacity = strength.current * pulse;
    if (discMaterial.current) discMaterial.current.opacity = strength.current * 0.1;
  });

  return (
    <group ref={group} position={[x, 0.035, z]} visible={false}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.018, 8, 72]} />
        <meshBasicMaterial
          ref={ringMaterial}
          color={color}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius, 48]} />
        <meshBasicMaterial
          ref={discMaterial}
          color={color}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
