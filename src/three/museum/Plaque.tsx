"use client";

import { useEffect, useMemo } from "react";
import { palette } from "./theme";
import { drawPlaque, toTexture } from "./textures";

type Props = {
  kicker?: string;
  title: string;
  accent: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  width: number;
  height: number;
};

/** Plaque de texte posée dans la scène, lisible quel que soit l'état de l'exposition. */
export function Plaque({ kicker, title, accent, x, y, z, yaw, width, height }: Props) {
  const texture = useMemo(() => {
    const colors = palette();
    return toTexture(
      drawPlaque({
        kicker,
        title,
        accent,
        ink: colors.text,
        muted: colors.muted,
        panel: colors.surface,
        displayFont: colors.fontDisplay,
        sansFont: colors.fontSans,
        aspect: width / height,
      }),
    );
  }, [kicker, title, accent, width, height]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={[x, y, z]} rotation={[0, yaw, 0]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  );
}
