import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

/*
 * Matières du hall : marbre (socle, colonnes, encadrements de porte), sol en
 * marbre poli (plus lisse, un peu réfléchissant), plâtre (murs, plafond,
 * corniche) et chêne (bancs, plan du comptoir).
 * Textures CC0 (voir public/textures/hall/CREDITS.md). Les UV sont calculés
 * en mètres (voir Surface.tsx), donc la taille de la matière reste la même
 * sur chaque face.
 */

export type Finish = "marbre" | "sol" | "platre" | "chene";
export type Finishes = Record<Finish, THREE.MeshStandardMaterial>;

/** Taille d'une tuile de texture, en mètres. */
export const TILE: Record<Finish, number> = { marbre: 3, sol: 3, platre: 4, chene: 1.5 };

/** Teinte multipliée sur la couleur de la texture. */
// Le plâtre reçoit une légère teinte froide : sous la lumière chaude, il ne vire plus au brun.
const TINT: Record<Finish, string> = { marbre: "#ffffff", sol: "#ffffff", platre: "#ecf1f6", chene: "#ffffff" };

/** Rugosité multipliée sur la carte de rugosité : le sol est plus lisse que le marbre des colonnes. */
const ROUGHNESS: Record<Finish, number> = { marbre: 1, sol: 0.55, platre: 1, chene: 1 };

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
      roughness: ROUGHNESS[finish],
    });
  return {
    marbre: make(0, "marbre"),
    sol: make(0, "sol"), // même marbre, surface plus lisse
    platre: make(3, "platre"),
    chene: make(6, "chene"),
  };
}

/** Les matières du hall. Les textures sont chargées avec Suspense (voir MuseumCanvas). */
export function useFinishes(): Finishes {
  const textures = useTexture(PATHS, configure);
  return useMemo(() => buildFinishes(textures), [textures]);
}
