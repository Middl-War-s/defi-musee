"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type PassportState = {
  /** Identifiants des expositions déjà ouvertes. */
  seen: string[];
  /** Marque une exposition comme découverte (sans doublon). */
  markAsSeen: (id: string) => void;
  /**
   * Lecture ponctuelle, sans abonnement : idéale dans un `useFrame` ou un
   * gestionnaire d'événement. Pour qu'un composant se mette à jour quand
   * l'exposition est découverte, utiliser plutôt `useIsDiscovered(id)`.
   */
  isDiscovered: (id: string) => boolean;
  /** Efface la progression (« Recommencer la visite »). */
  reset: () => void;
};

export const usePassport = create<PassportState>()(
  persist(
    (set, get) => ({
      seen: [],
      markAsSeen: (id) => {
        if (get().seen.includes(id)) return;
        set((state) => ({ seen: [...state.seen, id] }));
      },
      isDiscovered: (id) => get().seen.includes(id),
      reset: () => set({ seen: [] }),
    }),
    {
      name: "humanity2046-passport",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ seen: state.seen }),
    },
  ),
);

// En développement uniquement : `passport.getState().markAsSeen("alphafold")`
// dans la console du navigateur, pour tester sans passer par les fiches.
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  (window as unknown as { passport: typeof usePassport }).passport = usePassport;
}

/** Version réactive de `isDiscovered` : le composant se met à jour tout seul. */
export function useIsDiscovered(id: string): boolean {
  return usePassport((state) => state.seen.includes(id));
}
