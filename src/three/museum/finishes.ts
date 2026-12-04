import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

/*
 * Matières du hall : marbre (sol, socle, colonnes, encadrements de porte),
 * plâtre (murs, plafond, corniche) et chêne (bancs, plan du comptoir).
 * Textures CC0 (voir public/textures/hall/CREDITS.md). Les UV sont calculés
 * en mètres (voir Surface.tsx), donc la taille de la matière reste la même
 * sur chaque face.
 */

export type Finish = "marbre" | "platre" | "chene";
export type Finishes = Record<Finish, THREE.MeshStandardMaterial>;

/** Taille d'une tuile de texture, en mètres. */
export const TILE: Record<Finish, number> = { marbre: 3, platre: 4, chene: 1.5 };

/** Teinte multipliée sur la couleur de la texture. */
const TINT: Record<Finish, string> = { marbre: "#ffffff", platre: "#ffffff", chene: "#ffffff" };

// Ordre : couleur, normale, rugosité, pour marbre, plâtre, puis chêne.
const PATHS = [
  "/textures/hall/marbre-couleur.jpg",
  "/textures/hall/marbre-normale.jpg",
  "/textures/hall/marbre-rugosite.jpg",
  "/textures/hall/platre-couleur.jpg",
  "/textures/hall/platre-normale.jpg",
  "/textures/hall/platre-rugosite.jpg",
  "/textures/hall/chene-couleur.jpg",
  "/textures/hall/chene-normale.jpg",
  "/textures/hall/chene-rugosite.jpg",
];

/** Réglages communs, une fois par chargement : répétition, et sRGB pour la couleur seulement. */
function configure(loaded: THREE.Texture | THREE.Texture[]) {
  const list = Array.isArray(loaded) ? loaded : [loaded];
  list.forEach((texture, index) => {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 4;
    texture.colorSpace = index % 3 === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.needsUpdate = true;
  });
}

function buildFinishes(textures: THREE.Texture[]): Finishes {
  const make = (first: number, finish: Finish) =>
    new THREE.MeshStandardMaterial({
      map: textures[first],
      normalMap: textures[first + 1],
      roughnessMap: textures[first + 2],
      color: TINT[finish],
      roughness: 1,
    });
  return { marbre: make(0, "marbre"), platre: make(3, "platre"), chene: make(6, "chene") };
}

/** Les trois matières du hall. Les textures sont chargées avec Suspense (voir MuseumCanvas). */
export function useFinishes(): Finishes {
  const textures = useTexture(PATHS, configure);
  return useMemo(() => buildFinishes(textures), [textures]);
}
