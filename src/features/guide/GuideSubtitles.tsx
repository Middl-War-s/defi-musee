"use client";

import { stop } from "@/src/lib/guide";
import { useGuideStore } from "@/src/stores/guide";
import { useHydrated } from "@/src/stores/useHydrated";

/**
 * Sous-titres du guide, en bas de l'écran, et bouton muet/son.
 * Monté une seule fois dans le layout : disponible sur toutes les pages.
 */
export default function GuideSubtitles() {
  const hydrated = useHydrated();
  const subtitle = useGuideStore((state) => state.subtitle);
  const storedMuted = useGuideStore((state) => state.muted);
  const setMuted = useGuideStore((state) => state.setMuted);

  // Avant l'hydratation, on affiche l'état par défaut (son actif) pour que le
  // HTML du serveur et celui du navigateur soient identiques.
  const muted = hydrated && storedMuted;

  return (
    <>
      {/* Bouton muet/son, toujours visible, en bas à gauche. */}
      <button
        type="button"
        aria-pressed={muted}
        aria-label={muted ? "Réactiver la voix du guide" : "Couper la voix du guide"}
        title={muted ? "Réactiver la voix du guide" : "Couper la voix du guide"}
        onClick={() => setMuted(!muted)}
        className="fixed bottom-4 left-4 z-50 flex size-12 items-center justify-center rounded-full border border-text/15 bg-surface/95 text-accent transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <SpeakerIcon muted={muted} />
      </button>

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

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-6"
    >
      <path d="M4 9v6h4l5 4V5L8 9Z" />
      {muted ? (
        <path d="m17 9 5 6M22 9l-5 6" />
      ) : (
        <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
      )}
    </svg>
  );
}
