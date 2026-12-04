"use client";

import { useEffect, useMemo } from "react";
import { GALLERY } from "./gallery";
import { palette } from "./theme";
import { drawPlaque, toTexture } from "./textures";

type Props = {
  kicker?: string;
  title: string;
  /** Ligne discrète en bas de la plaque (ici : la source). */
  meta?: string;
  accent: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  width: number;
  height: number;
  /** Cartel de musée : fond clair, texte sombre, sans filet coloré. */
  cartel?: boolean;
};

/** Plaque de texte posée dans la scène, lisible quel que soit l'état de l'exposition. */
export function Plaque({ kicker, title, meta, accent, x, y, z, yaw, width, height, cartel = false }: Props) {
  const texture = useMemo(() => {
    const colors = palette();
    return toTexture(
      drawPlaque({
        // Résolution proportionnée à la taille réelle : une petite plaque n'a pas besoin de 1 024 px.
        width: Math.round(Math.min(1024, Math.max(512, width * 640))),
        kicker,
        title,
        meta,
        accent,
        bar: !cartel,
        ink: cartel ? GALLERY.cartelInk : colors.text,
        muted: cartel ? GALLERY.cartelMuted : colors.muted,
        panel: cartel ? GALLERY.cartelPanel : colors.surface,
        displayFont: colors.fontDisplay,
        sansFont: colors.fontSans,
        aspect: width / height,
      }),
    );
  }, [kicker, title, meta, accent, width, height, cartel]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={[x, y, z]} rotation={[0, yaw, 0]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  );
}
