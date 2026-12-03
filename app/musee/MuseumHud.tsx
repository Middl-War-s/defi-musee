"use client";

import { useMuseumHud } from "@/src/three/museum/hudStore";
import { usePointerCoarse } from "@/src/three/museum/support";
import { usePassport } from "@/src/stores/passport";
import "./museum.css";

/** Interface au-dessus de la scène : réticule, cible visée, annonces de salle. */
export default function MuseumHud() {
  const hover = useMuseumHud((state) => state.hover);
  const notice = useMuseumHud((state) => state.notice);
  const seen = usePassport((state) => state.seen);
  const coarse = usePointerCoarse();
  const restored = hover?.kind === "exhibit" && seen.includes(hover.id);

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-text ring-2 ring-bg/60"
      />

      {notice && (
        <div
          key={notice.key}
          role="status"
          className="museum-notice absolute inset-x-0 top-20 mx-auto w-[min(90vw,28rem)] rounded-2xl border border-text/15 bg-surface/95 px-5 py-4 text-center"
        >
          <p className="font-display text-2xl font-bold">{notice.title}</p>
          <p className="mt-1 text-base text-muted">{notice.text}</p>
        </div>
      )}

      <div
        className={`absolute inset-x-0 mx-auto w-[min(90vw,34rem)] text-center ${coarse ? "bottom-36" : "bottom-4"}`}
      >
        {hover ? (
          <p className="inline-block rounded-2xl bg-surface/95 px-5 py-2 text-base text-text">
            <span className="text-muted">
              {hover.kind === "quiz"
                ? "Lancer le quiz"
                : restored
                  ? "Revoir ce souvenir"
                  : "Restaurer ce souvenir"}{" "}
              :{" "}
            </span>
            <strong className="font-semibold">{hover.label}</strong>
            <span className="block text-sm text-muted">
              {coarse ? "Appuyez sur « Ouvrir »" : "Cliquez ou appuyez sur E"}
            </span>
          </p>
        ) : (
          <p className="text-sm text-muted">
            {coarse
              ? "Glissez le doigt pour regarder autour de vous"
              : "ZQSD ou ↑ ↓ ← → pour avancer et tourner · Cliquez pour regarder"}
          </p>
        )}
      </div>
    </div>
  );
}
