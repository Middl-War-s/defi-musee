"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
import type { Room } from "@/src/types";
import "./doors.css";

/** Durée de l'ouverture avant d'entrer dans la salle (moins d'une seconde). */
const OPEN_DURATION = 700;

type Props = {
  room: Room;
  isDiscovered: (id: string) => boolean;
};

/**
 * Porte d'une salle dans le hall : arche à la couleur de la salle, deux
 * battants et une plaque au nom de la salle. Au clic (ou Entrée), la porte
 * s'ouvre puis on entre dans /liste/[salle]. Sans animation si le visiteur
 * a demandé de réduire les animations.
 */
export default function HallDoor({ room, isDiscovered }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const href = `/liste/${room.id}`;

  const total = room.exhibitionIds.length;
  const count = room.exhibitionIds.filter(isDiscovered).length;

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Ouverture dans un nouvel onglet : comportement normal du lien.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Animations réduites : on entre tout de suite.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    event.preventDefault();
    if (open) return;
    setOpen(true);
    timer.current = setTimeout(() => router.push(href), OPEN_DURATION);
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={`door group flex w-full max-w-56 flex-col items-center gap-3 rounded-3xl p-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
        open ? "door-open" : ""
      }`}
      style={{ "--door": room.color } as CSSProperties}
    >
      <span className="sr-only">Entrer dans la salle </span>

      <span
        aria-hidden="true"
        className="door-frame block aspect-[3/4] w-full"
      >
        <span className="door-leaf door-leaf-left" />
        <span className="door-leaf door-leaf-right" />
      </span>

      {/* Plaque au nom de la salle. */}
      <span
        className="-mt-1 rounded-md border-2 px-4 py-1.5 font-display text-xl leading-tight font-bold text-bg shadow-md"
        style={{ backgroundColor: room.color, borderColor: room.color }}
      >
        {room.name}
      </span>
      <span className="sr-only">, </span>

      <span className="text-base text-muted">
        <span className="font-semibold text-text">
          {count}/{total}
        </span>{" "}
        découvertes
        {count === total && <span aria-hidden="true"> ✓</span>}
      </span>
    </Link>
  );
}
