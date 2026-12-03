"use client";

import { stop } from "@/src/lib/guide";
import { useGuideStore } from "@/src/stores/guide";
import MuteButton from "./MuteButton";

/**
 * Sous-titres du guide, en bas de l'écran, et bouton muet/son.
 * Monté une seule fois dans le layout : disponible sur toutes les pages.
 * (Dans une fenêtre modale comme la fiche d'exposition, voir GuideControls.)
 */
export default function GuideSubtitles() {
  const subtitle = useGuideStore((state) => state.subtitle);

  return (
    <>
      {/* Bouton muet/son, toujours visible, en bas à gauche. */}
      <MuteButton className="fixed bottom-4 left-4 z-50" />

      {/* Bandeau des sous-titres. La zone reste dans la page (vide quand le
          guide se tait) pour que les lecteurs d'écran annoncent chaque texte. */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-20 bottom-4 z-50 flex justify-center"
      >
        {subtitle && (
          <div className="pointer-events-auto flex max-w-2xl items-start gap-3 rounded-2xl border border-accent/40 bg-bg/95 px-4 py-3 shadow-lg shadow-bg/60">
            <p className="text-base leading-relaxed text-text">
              <span className="sr-only">Le guide : </span>
              {subtitle}
            </p>
            <button
              type="button"
              onClick={stop}
              aria-label="Arrêter le guide"
              className="-my-1 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span aria-hidden="true" className="text-xl leading-none">
                ×
              </span>
            </button>
          </div>
        )}
      </div>
    </>
  );
}
