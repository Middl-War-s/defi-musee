"use client";

import { useTour } from "./tour";
import { palette } from "./theme";

const BAR = 0.035; // épaisseur du contour
const DEPTH = 0.02;

type Props = {
  /** Identifiant de la cible (le même que Target.id). */
  id: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  width: number;
  height: number;
};

/**
 * Contour lumineux autour de la cible focusée : c'est elle qui s'ouvre avec
 * Entrée. Visible seulement quand le point de vue la vise.
 */
export function FocusFrame({ id, x, y, z, yaw, width, height }: Props) {
  const focused = useTour((state) => state.focus?.id === id);
  const accent = palette().accent;

  return (
    <group position={[x, y, z]} rotation={[0, yaw, 0]} visible={focused}>
      <mesh position={[0, height / 2 + BAR / 2, 0]}>
        <boxGeometry args={[width + 2 * BAR, BAR, DEPTH]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
      <mesh position={[0, -height / 2 - BAR / 2, 0]}>
        <boxGeometry args={[width + 2 * BAR, BAR, DEPTH]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
      <mesh position={[-width / 2 - BAR / 2, 0, 0]}>
        <boxGeometry args={[BAR, height, DEPTH]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
      <mesh position={[width / 2 + BAR / 2, 0, 0]}>
        <boxGeometry args={[BAR, height, DEPTH]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
    </group>
  );
}
