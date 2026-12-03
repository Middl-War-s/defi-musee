"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ViewMode = "3d" | "simple";

type ViewModeState = {
  /** Choix du visiteur. `null` : pas encore choisi (détection automatique). */
  mode: ViewMode | null;
  setMode: (mode: ViewMode) => void;
};

/**
 * Mode de visite choisi par le visiteur (3D ou simple). Une fois choisi, il
 * est gardé et la détection automatique ne le change plus.
 * Pour le mode réellement affiché, utiliser `useEffectiveViewMode()`.
 */
export const useViewMode = create<ViewModeState>()(
  persist(
    (set) => ({
      mode: null,
      setMode: (mode) => set({ mode }),
    }),
    {
      name: "viewMode",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ mode: state.mode }),
    },
  ),
);

type ViewNoticeState = {
  /** Message à afficher après un retour forcé vers la version simple. */
  notice: string | null;
  setNotice: (notice: string | null) => void;
};

/** Message passager (non sauvegardé), affiché par `ViewModeSwitch`. */
export const useViewNotice = create<ViewNoticeState>()((set) => ({
  notice: null,
  setNotice: (notice) => set({ notice }),
}));
