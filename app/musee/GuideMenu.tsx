"use client";

import { useEffect, useId, useRef } from "react";
import { getRoom } from "@/src/data";
import GuideControls from "@/src/features/guide/GuideControls";

type Props = {
  /** Salle dont le guide est ouvert, ou null quand le menu est fermé. */
  roomId: string | null;
  onClose: () => void;
  /** Lance la visite guidée de la salle (« Me guider »). Le menu se ferme ensuite. */
  onGuide: (roomId: string) => void;
};

/**
 * Menu du guide de salle : réécouter l'introduction, couper ou rétablir le son,
 * et « Me guider » (visite guidée des œuvres). Fenêtre modale native : les flèches
 * ne déplacent pas la caméra tant qu'elle est ouverte, et Échap la ferme.
 */
export default function GuideMenu({ roomId, onClose, onGuide }: Props) {
  const room = roomId ? getRoom(roomId) : undefined;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (room && !dialog.open) dialog.showModal();
    if (!room && dialog.open) dialog.close();
  }, [room]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[min(90vw,24rem)] rounded-2xl border border-text/15 bg-surface p-0 text-text backdrop:bg-bg/60"
    >
      {room && (
        <div className="flex flex-col gap-5 p-5">
          <div>
            <p className="text-sm text-muted">Salle {room.name}</p>
            <h2 id={titleId} className="font-display text-2xl font-bold" style={{ color: room.color }}>
              {room.guideName}
            </h2>
          </div>

          <GuideControls
            text={room.guideIntro}
            label="Écouter l'introduction"
            srDetail={` : présentation de la salle ${room.name}`}
          />

          <button
            type="button"
            onClick={() => onGuide(room.id)}
            className="min-h-11 rounded-full border border-accent px-5 font-semibold text-accent transition-colors hover:bg-accent hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Me guider
          </button>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="min-h-11 self-end rounded-full px-5 font-semibold text-accent hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Fermer
          </button>
        </div>
      )}
    </dialog>
  );
}
