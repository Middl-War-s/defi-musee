"use client";

import { usePathname, useRouter } from "next/navigation";
import { useViewMode, useViewNotice, type ViewMode } from "@/src/stores/viewMode";
import { useEffectiveViewMode } from "./useCapabilities";

const NO_3D = "3D non disponible sur cet appareil";

const option =
  "inline-flex min-h-9 items-center rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * Interrupteur 3D / Simple, en haut à droite (monté dans le layout).
 * Choisir « 3D » depuis la version sans 3D ouvre la visite 3D ; choisir
 * « Simple » pendant la visite 3D ramène au hall sans 3D.
 */
export default function ViewModeSwitch() {
  const { ready, webgl, mode } = useEffectiveViewMode();
  const setMode = useViewMode((state) => state.setMode);
  const setNotice = useViewNotice((state) => state.setNotice);
  const router = useRouter();
  const pathname = usePathname();

  function choose(next: ViewMode) {
    setMode(next);
    setNotice(null); // un nouveau choix rend l'ancien message inutile

    if (next === "3d" && pathname.startsWith("/liste")) router.push("/musee");
    if (next === "simple" && pathname.startsWith("/musee")) router.push("/liste");
  }

  return (
    <>
      {/* Rien avant l'hydratation : on ne connaît pas encore l'appareil. */}
      {ready && (
        <div
          role="group"
          aria-label="Mode de visite"
          className="fixed top-4 right-4 z-50 flex items-center gap-1 rounded-full border border-text/15 bg-surface/95 p-1 shadow-lg shadow-bg/40"
        >
          <button
            type="button"
            aria-pressed={webgl && mode === "3d"}
            aria-label={webgl ? "Visite en 3D" : NO_3D}
            // aria-disabled (et non disabled) : l'option reste atteignable au
            // clavier, pour que le message « 3D non disponible » soit lu.
            aria-disabled={!webgl}
            title={webgl ? undefined : NO_3D}
            onClick={() => {
              if (webgl) choose("3d");
            }}
            className={`${option} ${
              mode === "3d"
                ? "bg-accent text-bg"
                : webgl
                  ? "text-muted hover:text-text"
                  : "cursor-not-allowed font-normal text-muted"
            }`}
          >
            {webgl ? "3D" : NO_3D}
          </button>
          <button
            type="button"
            aria-pressed={mode === "simple"}
            aria-label="Visite simple, sans 3D"
            onClick={() => choose("simple")}
            className={`${option} ${
              mode === "simple" ? "bg-accent text-bg" : "text-muted hover:text-text"
            }`}
          >
            Simple
          </button>
        </div>
      )}
      <ViewNotice />
    </>
  );
}

/** Message après un retour forcé vers la version sans 3D. */
function ViewNotice() {
  const notice = useViewNotice((state) => state.notice);
  const setNotice = useViewNotice((state) => state.setNotice);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 top-32 z-50 flex justify-center"
    >
      {notice && (
        <div className="pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl border border-accent2/60 bg-surface/95 px-4 py-3 shadow-lg shadow-bg/60">
          <p className="text-base leading-relaxed text-text">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Fermer le message"
            className="-my-1 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ×
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
