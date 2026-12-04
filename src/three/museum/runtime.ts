import { createContext, useContext } from "react";
import type { Object3D } from "three";

export type TargetKind = "exhibit" | "quiz" | "door" | "point" | "guide";

/** Un élément de la scène qu'on peut viser, cibler au clavier ou ouvrir. */
export type Target = {
  id: string;
  label: string;
  kind: TargetKind;
  /** Point de vue depuis lequel la cible se voit (voir views.ts). */
  stopId: string;
  activate: () => void;
};

/**
 * Groupes interactifs de la scène, associés à leur cible (clic, survol), et
 * cibles par identifiant (clavier). Module-level : un seul musée est affiché à
 * la fois.
 */
export const museumTargets = new Map<Object3D, Target>();
export const museumTargetsById = new Map<string, Target>();

/** Enregistre un groupe comme cible ; renvoie la fonction qui le retire. */
export function registerTarget(object: Object3D | null, target: Target): () => void {
  if (!object) return () => undefined;
  museumTargets.set(object, target);
  museumTargetsById.set(target.id, target);
  return () => {
    museumTargets.delete(object);
    museumTargetsById.delete(target.id);
  };
}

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
