"use client";

import Image from "next/image";
import { getRoom, getRooms } from "@/src/data";
import HallDoor from "./HallDoor";

const rooms = getRooms();
// La sphère reprend l'image de la Terre (salle Environnement).
const earth = getRoom("environnement");

/**
 * Rotonde du hall : une grande sphère lumineuse au centre, éclairée par un
 * faisceau venu du haut, et une porte par salle autour (moitié à gauche,
 * moitié à droite sur grand écran ; sous la sphère sur téléphone). Généré à
 * partir de getRooms(). Les portes s'ouvrent au clic (voir HallDoor).
 */
export default function HallRotunda({
  isDiscovered,
}: {
  isDiscovered: (id: string) => boolean;
}) {
  const half = Math.ceil(rooms.length / 2);
  const left = rooms.slice(0, half);
  const right = rooms.slice(half);

  const door = (index: number) => (
    <li key={rooms[index].id} className="flex min-w-0 justify-center">
      <HallDoor room={rooms[index]} isDiscovered={isDiscovered} />
    </li>
  );

  return (
    <div className="relative isolate">
      {/* Faisceau de lumière qui descend sur la sphère. */}
      <div aria-hidden="true" className="fx-beam -z-10" />

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_minmax(260px,360px)_1fr] lg:gap-10">
        {/* Sphère centrale (au milieu sur grand écran, en haut sur téléphone). */}
        <div
          aria-hidden="true"
          className="relative mx-auto w-[min(62vw,280px)] pt-10 lg:order-2 lg:w-full lg:pt-24"
        >
          <div className="relative">
            <div className="fx-sphere-halo" />
            <div className="fx-sphere">
              {earth?.image && (
                <Image
                  src={earth.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 360px, 62vw"
                  className="object-cover"
                />
              )}
            </div>
          </div>
        </div>

        {/* Portes : sous la sphère sur téléphone (2 colonnes), autour sur PC. */}
        <ul
          className="grid grid-cols-2 gap-4 sm:gap-6 lg:order-1 lg:grid-cols-1"
        >
          {left.map((_, i) => door(i))}
        </ul>
        <ul
          className="grid grid-cols-2 gap-4 sm:gap-6 lg:order-3 lg:grid-cols-1"
        >
          {right.map((_, i) => door(half + i))}
        </ul>
      </div>
    </div>
  );
}
