"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { WALL_H, type Box } from "./layout";
import { GALLERY } from "./gallery";

/*
 * Matériaux PBR de l'architecture (couleur, normale, rugosité), à partir de
 * textures CC0 d'ambientCG (voir public/textures/CREDITS.txt) :
 * parquet dans les salles, marbre dans le hall, plâtre aux murs et plafonds.
 *
 * Chaque matériau est créé une fois et partagé par toutes les surfaces. Les
 * textures se répètent (RepeatWrapping) : c'est la géométrie qui porte
 * l'échelle, ses UV sont en mètres divisés par la taille d'un motif.
 */

const TEXTURES = {
  parquetColor: "/textures/parquet/color.webp",
  parquetNormal: "/textures/parquet/normal.webp",
  parquetRough: "/textures/parquet/roughness.webp",
  plasterColor: "/textures/platre/color.webp",
  plasterNormal: "/textures/platre/normal.webp",
  plasterRough: "/textures/platre/roughness.webp",
  marbleColor: "/textures/marbre/color.webp",
  marbleNormal: "/textures/marbre/normal.webp",
  marbleRough: "/textures/marbre/roughness.webp",
};

type TextureSet = Record<keyof typeof TEXTURES, THREE.Texture>;

/** Taille d'un motif de texture, en mètres. */
export const TILE = { parquet: 1.6, plaster: 2.5, marble: 2.4 } as const;

export type SurfaceName = "parquet" | "marble" | "wall" | "hallWall" | "ceiling";

type Surface = { material: THREE.MeshStandardMaterial; tile: number };
type Surfaces = Record<SurfaceName, Surface>;

const SurfacesContext = createContext<Surfaces | null>(null);

/** Prépare les textures partagées : répétition, filtrage, espace de couleur. */
function prepare(textures: TextureSet): void {
  for (const [key, texture] of Object.entries(textures)) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    texture.colorSpace = key.endsWith("Color") ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.needsUpdate = true;
  }
}

function makeSurfaces(t: TextureSet): Surfaces {
  const plaster = (color: string, roughness: number) =>
    new THREE.MeshStandardMaterial({
      color,
      map: t.plasterColor,
      normalMap: t.plasterNormal,
      normalScale: new THREE.Vector2(0.6, 0.6),
      roughnessMap: t.plasterRough,
      roughness,
      envMapIntensity: 0.6,
    });
  return {
    // Parquet vitrifié : il reflète doucement les spots.
    parquet: {
      tile: TILE.parquet,
      material: new THREE.MeshStandardMaterial({
        color: GALLERY.parquetTint,
        map: t.parquetColor,
        normalMap: t.parquetNormal,
        normalScale: new THREE.Vector2(0.8, 0.8),
        roughnessMap: t.parquetRough,
        roughness: 0.55,
        envMapIntensity: 1.4,
      }),
    },
    // Marbre poli : le hall reflète la Terre et les portes.
    marble: {
      tile: TILE.marble,
      material: new THREE.MeshStandardMaterial({
        color: GALLERY.marbleTint,
        map: t.marbleColor,
        normalMap: t.marbleNormal,
        roughnessMap: t.marbleRough,
        roughness: 0.35,
        envMapIntensity: 1.6,
      }),
    },
    wall: { tile: TILE.plaster, material: plaster(GALLERY.wall, 1) },
    hallWall: { tile: TILE.plaster, material: plaster(GALLERY.hallWall, 1) },
    ceiling: { tile: TILE.plaster, material: plaster(GALLERY.ceiling, 1) },
  };
}

/** Charge les textures (Suspense) et fournit les matériaux à la scène. */
export function SurfacesProvider({ children }: { children: ReactNode }) {
  const textures = useTexture(TEXTURES) as TextureSet;
  const surfaces = useMemo(() => {
    prepare(textures);
    return makeSurfaces(textures);
  }, [textures]);

  useEffect(
    () => () => {
      for (const surface of Object.values(surfaces)) surface.material.dispose();
    },
    [surfaces],
  );

  return <SurfacesContext.Provider value={surfaces}>{children}</SurfacesContext.Provider>;
}

function useSurface(name: SurfaceName): Surface {
  const surfaces = useContext(SurfacesContext);
  if (!surfaces) throw new Error("useSurface doit être utilisé dans <SurfacesProvider>.");
  return surfaces[name];
}

/**
 * Pavé dont les UV sont à l'échelle : le motif garde la même taille quelle que
 * soit la dimension de la face. Faces de BoxGeometry : ±x, ±y, ±z.
 */
function tiledBox(width: number, height: number, depth: number, tile: number): THREE.BoxGeometry {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const uv = geometry.getAttribute("uv") as THREE.BufferAttribute;
  // Taille (u, v) de chaque paire de faces, dans l'ordre de BoxGeometry.
  const faces: [number, number][] = [
    [depth, height],
    [depth, height],
    [width, depth],
    [width, depth],
    [width, height],
    [width, height],
  ];
  faces.forEach(([su, sv], face) => {
    for (let i = face * 4; i < face * 4 + 4; i++) {
      uv.setXY(i, (uv.getX(i) * su) / tile, (uv.getY(i) * sv) / tile);
    }
  });
  uv.needsUpdate = true;
  return geometry;
}

type SurfaceBlockProps = {
  box: Box;
  y0?: number;
  y1?: number;
  surface: SurfaceName;
  castShadow?: boolean;
};

/** Pavé texturé : sols, murs, plafonds. */
export function SurfaceBlock({ box, y0 = 0, y1 = WALL_H, surface, castShadow = false }: SurfaceBlockProps) {
  const { material, tile } = useSurface(surface);
  const width = box.maxX - box.minX;
  const depth = box.maxZ - box.minZ;
  const height = y1 - y0;
  const geometry = useMemo(() => tiledBox(width, height, depth, tile), [width, height, depth, tile]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      material={material}
      position={[(box.minX + box.maxX) / 2, (y0 + y1) / 2, (box.minZ + box.maxZ) / 2]}
      castShadow={castShadow}
      receiveShadow
    />
  );
}
