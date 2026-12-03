import { createContext, useContext } from "react";
import type { Object3D } from "three";

/** Un élément de la scène qu'on peut viser et ouvrir. */
export type Target = {
  id: string;
  label: string;
  kind: "exhibit" | "quiz";
  activate: () => void;
};

/**
 * Groupes interactifs de la scène, associés à leur cible. Module-level : un seul
 * musée est affiché à la fois, et le Player le parcourt à chaque frame.
 */
export const museumTargets = new Map<Object3D, Target>();

/** Réglages partagés par la scène (la réduction des animations vient du système). */
export type MuseumRuntime = {
  reduceMotion: boolean;
};

export const MuseumRuntimeContext = createContext<MuseumRuntime | null>(null);

export function useMuseumRuntime(): MuseumRuntime {
  const runtime = useContext(MuseumRuntimeContext);
  if (!runtime) throw new Error("Ce composant doit être rendu dans la scène du musée.");
  return runtime;
}
