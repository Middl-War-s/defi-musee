import { create } from "zustand";
import type { TargetKind } from "./runtime";

/*
 * État affiché par l'interface au-dessus de la scène (cible survolée, annonces).
 * Il vit hors de React Three Fiber pour que la scène ne se redessine pas à
 * chaque mouvement de souris.
 */

export type HoverInfo = { id: string; label: string; kind: TargetKind };
export type Notice = { key: number; title: string; text: string };

type MuseumHudState = {
  hover: HoverInfo | null;
  notice: Notice | null;
  /** Vrai une fois que le visiteur a ouvert le guide : l'indice ne revient plus. */
  guideHintSeen: boolean;
  setHover: (hover: HoverInfo | null) => void;
  showNotice: (title: string, text: string) => void;
  markGuideHintSeen: () => void;
};

const NOTICE_MS = 3200;
const GUIDE_HINT_KEY = "musee-aide-guide";
let noticeCount = 0;

function readGuideHintSeen(): boolean {
  try {
    return window.localStorage.getItem(GUIDE_HINT_KEY) === "1";
  } catch {
    return false; // Pas de stockage : l'indice reviendra à la prochaine visite.
  }
}

export const useMuseumHud = create<MuseumHudState>()((set) => ({
  hover: null,
  notice: null,
  guideHintSeen: typeof window !== "undefined" && readGuideHintSeen(),
  setHover: (hover) => set({ hover }),
  showNotice: (title, text) => {
    noticeCount += 1;
    const key = noticeCount;
    set({ notice: { key, title, text } });
    window.setTimeout(() => {
      set((state) => (state.notice?.key === key ? { notice: null } : state));
    }, NOTICE_MS);
  },
  markGuideHintSeen: () => {
    try {
      window.localStorage.setItem(GUIDE_HINT_KEY, "1");
    } catch {
      // Ignoré : l'indice reviendra.
    }
    set({ guideHintSeen: true });
  },
}));
