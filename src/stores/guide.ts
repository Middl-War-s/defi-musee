"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type GuideState = {
  /** Voix coupée : les sous-titres restent affichés, mais rien n'est lu. */
  muted: boolean;
  /** Texte affiché en sous-titre, `null` quand le guide se tait. */
  subtitle: string | null;
  setMuted: (muted: boolean) => void;
  setSubtitle: (subtitle: string | null) => void;
};

/**
 * État du guide vocal. Pour faire parler le guide, utiliser `speak()` et
 * `stop()` de `@/src/lib/guide` (ils mettent ce store à jour).
 */
export const useGuideStore = create<GuideState>()(
  persist(
    (set) => ({
      muted: false,
      subtitle: null,
      setMuted: (muted) => set({ muted }),
      setSubtitle: (subtitle) => set({ subtitle }),
    }),
    {
      name: "humanity2046-guide",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Seul le choix muet/son est gardé d'une visite à l'autre.
      partialize: (state) => ({ muted: state.muted }),
    },
  ),
);

/** Vrai pendant que le guide lit (ou affiche) exactement `text`. */
export function useIsSpeaking(text: string): boolean {
  return useGuideStore((state) => state.subtitle === text);
}
