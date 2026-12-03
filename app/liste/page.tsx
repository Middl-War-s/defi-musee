"use client";

// HALL de la version sans 3D : introduction + cartes des salles. Chaque salle
// a sa propre page (/liste/[salle]), générée à partir de getRooms().

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  getAmbiance,
  getExhibitions,
  getListe,
  getRooms,
  isMuseum3DReady,
} from "@/src/data";
import HelpButton from "@/src/features/help/HelpButton";
import PassportBadge from "@/src/features/passport/PassportBadge";
import ExhibitionPanel from "@/src/features/exhibitions/ExhibitionPanel";
import Constellation from "@/src/features/rooms/Constellation";
import HallRotunda from "@/src/features/rooms/HallRotunda";
import { useDiscovery } from "@/src/features/rooms/useDiscovery";
import Reveal from "@/src/features/ui/Reveal";
import Starfield from "@/src/features/ui/Starfield";
import Visit3DLink from "@/src/features/viewmode/Visit3DLink";

const rooms = getRooms();
const allExhibitions = getExhibitions();
const text = getListe();
const ambiance = getAmbiance("liste");

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function HallPage() {
  const { hydrated, isDiscovered, revivingId, onPanelClosed } = useDiscovery();

  // Fiche ouverte depuis la constellation.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  function closePanel() {
    setSelectedId(null);
    onPanelClosed();
  }

  const total = allExhibitions.length;
  const count = allExhibitions.filter((e) => isDiscovered(e.id)).length;

  // Le bouton mène à la salle de la première exposition pas encore découverte.
  const nextRoom = rooms.find((room) =>
    room.exhibitionIds.some((id) => !isDiscovered(id)),
  );
  const nextId = nextRoom?.exhibitionIds.find((id) => !isDiscovered(id));
  const visitHref = nextRoom
    ? `/liste/${nextRoom.id}#expo-${nextId}`
    : `/liste/${rooms[0].id}`;
  const label =
    count === 0 ? text.start : count === total ? text.restart : text.continue;

  return (
    <main className="relative isolate flex w-full flex-col pb-28">
      <Starfield />

      {/* ─── Introduction ─── */}
      <section
        aria-labelledby="liste-titre"
        className="relative flex min-h-[88dvh] flex-col justify-end overflow-hidden"
      >
        {/* Image d'ambiance (fixe). */}
        <div aria-hidden="true" className="absolute inset-0">
          <Image
            src={ambiance.image}
            alt=""
            fill
            priority
            sizes="100vw"
            className="fx-kenburns"
          />
          <div className="absolute inset-0 bg-linear-to-t from-bg via-bg/30 to-bg/5" />
          <div className="absolute inset-0 bg-linear-to-r from-bg/65 via-bg/15 to-transparent" />
          <div className="fx-grain" />
        </div>

        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-28 pb-12 sm:px-8 sm:pb-16">
          {/* Caché tant que la visite 3D n'est pas prête (src/data/site.ts). */}
          {/* Caché aussi si l'appareil ne sait pas afficher la 3D. */}
          {isMuseum3DReady() && (
            <Visit3DLink
              href={text.back3d.href}
              ariaLabel={text.back3d.ariaLabel}
              className={`inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-text/25 bg-bg/85 px-5 text-base text-text transition-colors hover:border-accent hover:text-accent ${focusRing}`}
            >
              <span aria-hidden="true">◈</span>
              {text.back3d.label}
              <span aria-hidden="true">→</span>
            </Visit3DLink>
          )}

          <p className="font-display text-base tracking-[0.3em] text-muted uppercase">
            {text.eyebrow}
          </p>
          <h1
            id="liste-titre"
            className="max-w-4xl font-display text-[clamp(2.5rem,8vw,6rem)] leading-[0.95] font-bold tracking-tight"
          >
            {text.title}
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-text/90">
            {text.tagline}
          </p>

          {/* Progression du passeport. */}
          <div className="flex max-w-md flex-col gap-2">
            <p className="flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold">
                {hydrated ? count : "–"}
              </span>
              <span className="text-base text-muted">
                / {total} souvenirs ravivés
              </span>
            </p>
            <div
              role="progressbar"
              aria-label="Progression de la visite"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={count}
              className="h-2 overflow-hidden rounded-full bg-text/15"
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-accent2 to-accent motion-safe:transition-[width] motion-safe:duration-700"
                style={{ width: `${(count / total) * 100}%` }}
              />
            </div>
          </div>

          <Link
            href={visitHref}
            className={`fx-halo mt-2 inline-flex min-h-14 items-center gap-3 self-start rounded-full bg-accent px-8 font-display text-lg font-semibold text-bg transition-colors hover:bg-accent/85 ${focusRing}`}
          >
            {label}
            <span aria-hidden="true">→</span>
          </Link>

          <p className="text-sm text-muted">
            Image : {ambiance.imageCredit.author}, {ambiance.imageCredit.license}{" "}
            (
            <a
              href={ambiance.imageCredit.source}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-text"
            >
              source
            </a>
            )
          </p>
        </div>
      </section>

      {/* ─── Les salles ─── */}
      <section
        aria-labelledby="salles-titre"
        className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-8 sm:px-8"
      >
        <Reveal as="header" className="flex flex-col gap-2">
          <h2 id="salles-titre" className="text-3xl font-bold sm:text-4xl">
            {text.hall.title}
          </h2>
          <p className="text-base text-muted">{text.hall.intro}</p>
        </Reveal>

        {/* Rotonde : la sphère au centre, les salles autour comme des portes. */}
        <HallRotunda isDiscovered={isDiscovered} />
      </section>

      {/* ─── Constellation des expositions ─── */}
      <section
        aria-labelledby="constellation-titre"
        className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-20 sm:px-8"
      >
        <header className="flex flex-col gap-2">
          <h2 id="constellation-titre" className="text-3xl font-bold sm:text-4xl">
            {text.constellation.title}
          </h2>
          <p className="max-w-2xl text-base text-muted">{text.constellation.intro}</p>
        </header>

        <Constellation
          isDiscovered={isDiscovered}
          revivingId={revivingId}
          onOpen={setSelectedId}
        />

        {/* Légende : couleur et progression de chaque salle. */}
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2" aria-label="Légende">
          {rooms.map((room) => (
            <li key={room.id} className="flex items-center gap-2 text-base">
              <span
                aria-hidden="true"
                className="size-3 rounded-full"
                style={{ backgroundColor: room.color }}
              />
              {room.name}
              <span className="text-muted">
                {room.exhibitionIds.filter(isDiscovered).length}/
                {room.exhibitionIds.length}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <ExhibitionPanel exhibitionId={selectedId} onClose={closePanel} />
      <PassportBadge />
      <HelpButton />
    </main>
  );
}
