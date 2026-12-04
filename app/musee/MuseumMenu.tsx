"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { tour, useTour } from "@/src/three/museum/tour";

type Props = {
  /** Lien vers la version sans 3D (texte et adresse viennent de src/data). */
  exit: { label: string; href: string };
  onExit: () => void;
};

const item =
  "flex min-h-12 w-full items-center justify-center rounded-full border px-5 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * Menu de la visite, ouvert par Échap quand aucune fiche n'est ouverte.
 * Fenêtre modale native : Tab y reste, Échap la ferme et rend le clavier à
 * la scène.
 */
export default function MuseumMenu({ exit, onExit }: Props) {
  const open = useTour((state) => state.menuOpen);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  function resume() {
    tour.closeMenu();
    tour.focusScene();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={() => {
        if (useTour.getState().menuOpen) resume();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) resume();
      }}
      className="m-auto w-[min(90vw,22rem)] rounded-2xl border border-text/15 bg-surface p-6 text-text backdrop:bg-bg/70"
    >
      <h2 id={titleId} className="text-center text-2xl font-bold">
        Menu de la visite
      </h2>
      <div className="mt-5 flex flex-col gap-3">
        <button type="button" autoFocus onClick={resume} className={`${item} border-accent bg-accent text-bg hover:bg-accent/85`}>
          Reprendre la visite
        </button>
        <button
          type="button"
          onClick={() => {
            resume();
            tour.home();
          }}
          className={`${item} border-text/25 hover:border-accent`}
        >
          Retour au hall
        </button>
        <Link href={exit.href} onClick={onExit} className={`${item} border-text/25 hover:border-accent`}>
          {exit.label}
        </Link>
      </div>
      <p className="mt-4 text-center text-sm text-muted">Échap pour reprendre la visite</p>
    </dialog>
  );
}
