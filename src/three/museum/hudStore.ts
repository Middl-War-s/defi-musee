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
  setHover: (hover: HoverInfo | null) => void;
  showNotice: (title: string, text: string) => void;
};

const NOTICE_MS = 3200;
let noticeCount = 0;

export const useMuseumHud = create<MuseumHudState>()((set) => ({
  hover: null,
  notice: null,
  setHover: (hover) => set({ hover }),
  showNotice: (title, text) => {
    noticeCount += 1;
    const key = noticeCount;
    set({ notice: { key, title, text } });
    window.setTimeout(() => {
      set((state) => (state.notice?.key === key ? { notice: null } : state));
    }, NOTICE_MS);
  },
}));
