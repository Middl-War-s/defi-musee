import { useSyncExternalStore } from "react";

const COARSE_POINTER = "(pointer: coarse)";

/** Vrai si WebGL (2 ou 1) est disponible dans ce navigateur. */
export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function subscribeCoarse(onChange: () => void): () => void {
  const query = window.matchMedia(COARSE_POINTER);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Vrai sur un écran tactile, sans souris. Faux pendant le rendu serveur. */
export function usePointerCoarse(): boolean {
  return useSyncExternalStore(
    subscribeCoarse,
    () => window.matchMedia(COARSE_POINTER).matches,
    () => false,
  );
}
