"use client";

import { useEffect, useId, useRef, useState } from "react";
// Import direct des salles : le badge (présent sur presque toutes les pages)
// n'embarque pas les textes des expositions dans le JavaScript du navigateur.
import { rooms } from "@/src/data/rooms";
import { usePassport } from "@/src/stores/passport";
import { useHydrated } from "@/src/stores/useHydrated";
import Icon from "@/src/features/ui/Icon";
import "@/src/features/ui/effects.css";

/** Total des expositions : chacune appartient à une salle. */
const total = rooms.reduce((sum, room) => sum + room.exhibitionIds.length, 0);

function countSeen(ids: string[], seen: string[]): number {
  return ids.filter((id) => seen.includes(id)).length;
}

function isRoomComplete(ids: string[], seen: string[]): boolean {
  return ids.every((id) => seen.includes(id));
}

export default function PassportBadge() {
  const seen = usePassport((state) => state.seen);
  const reset = usePassport((state) => state.reset);
  const hydrated = useHydrated();

  const [open, setOpen] = useState(false);
  const [celebration, setCelebration] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const discovered = hydrated ? seen.length : 0;
  const museumComplete = hydrated && discovered === total;

  // Badge compact dès qu'on a fait défiler la page.
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const update = () => setCompact(window.scrollY > 80);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Message de félicitation au moment où une salle (ou tout le musée) est complétée.
  useEffect(() => {
    return usePassport.subscribe((state, previous) => {
      if (state.seen.length <= previous.seen.length) return;

      const wasMuseumComplete = previous.seen.length === total;
      if (state.seen.length === total && !wasMuseumComplete) {
        setCelebration("Bravo ! Vous avez fait revivre tout le musée.");
        return;
      }

      const completedRoom = rooms.find(
        (room) =>
          isRoomComplete(room.exhibitionIds, state.seen) &&
          !isRoomComplete(room.exhibitionIds, previous.seen),
      );
      if (completedRoom) {
        setCelebration(`Salle ${completedRoom.name} complète !`);
      }
    });
  }, []);

  useEffect(() => {
    if (!celebration) return;
    const timer = setTimeout(() => setCelebration(null), 5000);
    return () => clearTimeout(timer);
  }, [celebration]);

  // Fermeture avec Échap ou clic à l'extérieur.
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  function handleReset() {
    if (window.confirm("Effacer votre progression et recommencer la visite ?")) {
      reset();
      setCelebration(null);
    }
  }


  return (
    <div
      ref={containerRef}
      className="fixed top-18 right-4 z-50 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 items-center gap-2 rounded-full border border-text/15 bg-surface/95 px-4 py-2 text-base text-text transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Icon name="diamond" className="size-3.5 text-accent" />
        <span className="tabular-nums">
          {/* La clé change quand le compteur change : l'animation « pop » rejoue. */}
          <span
            key={discovered}
            className={hydrated && discovered > 0 ? "fx-pop" : undefined}
          >
            {hydrated ? discovered : "–"}
          </span>
          /{total}
          {/* Au défilement, le badge devient compact (« 3/16 ») pour ne pas
              recouvrir le contenu ; le texte reste lu par les lecteurs d'écran. */}
          <span className={compact && !open ? "sr-only" : undefined}>
            {" "}
            expositions découvertes
          </span>
        </span>
      </button>

      <p
        aria-live="polite"
        className={
          celebration
            ? "rounded-xl border border-accent2/60 bg-surface/95 px-4 py-2 text-base text-text"
            : "sr-only"
        }
      >
        {celebration}
      </p>

      {open && (
        <section
          id={panelId}
          aria-label="Passeport du visiteur"
          className="w-80 max-w-full rounded-2xl border border-text/15 bg-surface/95 p-4 text-base text-text shadow-lg"
        >
          <h2 className="mb-3 text-lg font-semibold">Passeport</h2>

          <ul className="flex flex-col gap-3">
            {rooms.map((room) => {
              const count = countSeen(room.exhibitionIds, seen);
              const roomTotal = room.exhibitionIds.length;
              const complete = count === roomTotal;
              return (
                <li key={room.id} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-3 rounded-full"
                        style={{ backgroundColor: room.color }}
                      />
                      {room.name}
                    </span>
                    <span className="text-muted">
                      {count}/{roomTotal}
                    </span>
                  </div>
                  <div
                    className="h-2 overflow-hidden rounded-full bg-bg/85"
                    role="progressbar"
                    aria-label={`Salle ${room.name}`}
                    aria-valuemin={0}
                    aria-valuemax={roomTotal}
                    aria-valuenow={count}
                  >
                    <div
                      className="h-full rounded-full transition-[width]"
                      style={{
                        width: `${(count / roomTotal) * 100}%`,
                        backgroundColor: room.color,
                      }}
                    />
                  </div>
                  {complete && (
                    <p className="text-muted">Salle complète, bravo !</p>
                  )}
                </li>
              );
            })}
          </ul>

          {museumComplete && (
            <p className="mt-4 rounded-xl border border-accent2/60 px-3 py-2">
              Félicitations ! Vous avez fait revivre toutes les expositions du
              musée.
            </p>
          )}

          <button
            type="button"
            onClick={handleReset}
            disabled={discovered === 0}
            className="mt-4 min-h-11 w-full rounded-full border border-accent px-4 py-2 text-base text-accent transition-colors hover:bg-accent hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-accent"
          >
            Recommencer la visite
          </button>
        </section>
      )}
    </div>
  );
}
