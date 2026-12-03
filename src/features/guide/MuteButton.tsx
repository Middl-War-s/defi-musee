"use client";

import { useGuideStore } from "@/src/stores/guide";
import { useHydrated } from "@/src/stores/useHydrated";

/**
 * Bouton muet/son du guide. Bouton à bascule : son nom reste « Couper la voix
 * du guide » et `aria-pressed` dit si la voix est coupée.
 */
export default function MuteButton({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  const storedMuted = useGuideStore((state) => state.muted);
  const setMuted = useGuideStore((state) => state.setMuted);

  // Avant l'hydratation, état par défaut (son actif) : même HTML que le serveur.
  const muted = hydrated && storedMuted;

  return (
    <button
      type="button"
      aria-pressed={muted}
      aria-label="Couper la voix du guide"
      title={muted ? "Voix du guide coupée" : "Couper la voix du guide"}
      onClick={() => setMuted(!muted)}
      className={`flex size-12 shrink-0 items-center justify-center rounded-full border bg-surface/95 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        muted ? "border-text/40 text-muted" : "border-text/15 text-accent"
      } ${className}`}
    >
      <SpeakerIcon muted={muted} />
    </button>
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
