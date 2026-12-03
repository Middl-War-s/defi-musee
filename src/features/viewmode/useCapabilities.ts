"use client";

import { useSyncExternalStore } from "react";
import { useHydrated } from "@/src/stores/useHydrated";
import { useViewMode, type ViewMode } from "@/src/stores/viewMode";

export type Capabilities = {
  /** WebGL 2 ou WebGL 1 disponible. */
  webgl: boolean;
  /** Écran de moins de 768 px de large. */
  smallScreen: boolean;
  /** Le visiteur a demandé de réduire les animations. */
  reducedMotion: boolean;
  /** `false` pendant le rendu serveur et l'hydratation : ne rien décider avant. */
  ready: boolean;
};

const SMALL_SCREEN = "(max-width: 767.98px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

// La détection WebGL crée un contexte : on ne la fait qu'une fois.
let webglCache: boolean | undefined;

function detectWebGL(): boolean {
  if (webglCache !== undefined) return webglCache;
  let result = false;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const gl =
      (canvas.getContext("webgl2") as WebGL2RenderingContext | null) ??
      (canvas.getContext("webgl") as WebGLRenderingContext | null);
    if (gl) {
      result = true;
      // Libère tout de suite le contexte de test.
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    result = false;
  }
  webglCache = result;
  return result;
}

const noSubscribe = () => () => {};

function subscribeQuery(query: string) {
  return (onChange: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  };
}

const subscribeSmall = subscribeQuery(SMALL_SCREEN);
const subscribeMotion = subscribeQuery(REDUCED_MOTION);

/** Ce que l'appareil sait faire. Côté client uniquement. */
export function useCapabilities(): Capabilities {
  const ready = useHydrated();
  const webgl = useSyncExternalStore(noSubscribe, detectWebGL, () => false);
  const smallScreen = useSyncExternalStore(
    subscribeSmall,
    () => window.matchMedia(SMALL_SCREEN).matches,
    () => false,
  );
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  return { webgl, smallScreen, reducedMotion, ready };
}

export type EffectiveViewMode = Capabilities & {
  /** Mode affiché. Ne s'en servir que si `ready` est vrai. */
  mode: ViewMode;
  /** Choix du visiteur (`null` s'il n'a pas encore choisi). */
  chosen: ViewMode | null;
};

/**
 * Mode effectif : le choix du visiteur s'il en a fait un (sauf si la 3D est
 * impossible), sinon la 3D seulement sur un grand écran, avec WebGL et sans
 * demande de réduction des animations.
 */
export function useEffectiveViewMode(): EffectiveViewMode {
  const capabilities = useCapabilities();
  const stored = useViewMode((state) => state.mode);
  const chosen = capabilities.ready ? stored : null;

  let mode: ViewMode;
  if (!capabilities.webgl) {
    mode = "simple";
  } else if (chosen) {
    mode = chosen;
  } else {
    mode =
      !capabilities.smallScreen && !capabilities.reducedMotion ? "3d" : "simple";
  }

  return { ...capabilities, mode, chosen };
}
