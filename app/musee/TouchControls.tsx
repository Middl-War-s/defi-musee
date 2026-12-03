"use client";

import type { PointerEvent, ReactNode } from "react";
import { type MoveAction, movement, requestActivate } from "@/src/three/museum/controls";
import { useMuseumHud } from "@/src/three/museum/hudStore";
import { usePointerCoarse } from "@/src/three/museum/support";

const padButton =
  "flex size-14 touch-none select-none items-center justify-center rounded-2xl border border-text/15 bg-surface/90 text-xl text-text transition-colors active:border-accent active:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * Commandes tactiles : une croix pour avancer, reculer et tourner (maintenir
 * le bouton), et « Ouvrir » pour la cible visée. N'apparaît que sur écran
 * tactile ; le regard se fait en glissant le doigt sur la scène.
 */
export default function TouchControls() {
  const coarse = usePointerCoarse();
  const hover = useMuseumHud((state) => state.hover);
  if (!coarse) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      <div className="pointer-events-auto absolute bottom-4 left-4 grid grid-cols-3 grid-rows-2 gap-2">
        <HoldButton action="forward" label="Avancer" className="col-start-2 row-start-1">
          ↑
        </HoldButton>
        <HoldButton action="turnLeft" label="Tourner à gauche" className="col-start-1 row-start-2">
          ←
        </HoldButton>
        <HoldButton action="back" label="Reculer" className="col-start-2 row-start-2">
          ↓
        </HoldButton>
        <HoldButton action="turnRight" label="Tourner à droite" className="col-start-3 row-start-2">
          →
        </HoldButton>
      </div>

      {hover && (
        <button
          type="button"
          onClick={() => requestActivate()}
          className="pointer-events-auto absolute right-4 bottom-24 min-h-12 rounded-full bg-accent px-6 font-display text-lg font-semibold text-bg transition-colors hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Ouvrir
        </button>
      )}
    </div>
  );
}

function HoldButton({
  action,
  label,
  className,
  children,
}: {
  action: MoveAction;
  label: string;
  className: string;
  children: ReactNode;
}) {
  const press = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    movement[action] = true;
  };
  const release = () => {
    movement[action] = false;
  };

  return (
    <button
      type="button"
      aria-label={label}
      className={`${padButton} ${className}`}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
