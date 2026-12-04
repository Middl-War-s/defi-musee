"use client";

import Link from "next/link";
import { ViewTransition, useState } from "react";
import { getExhibitionsByRoom, getListe, getQuizByRoom, getRoom, getRooms } from "@/src/data";
import ExhibitionPanel from "@/src/features/exhibitions/ExhibitionPanel";
import RoomGuide from "@/src/features/guide/RoomGuide";
import HelpButton from "@/src/features/help/HelpButton";
import PassportBadge from "@/src/features/passport/PassportBadge";
import RoomQuiz from "@/src/features/quiz/RoomQuiz";
import Icon from "@/src/features/ui/Icon";
import MemoryImage from "@/src/features/ui/MemoryImage";
import Starfield from "@/src/features/ui/Starfield";
import ExhibitionCard from "./ExhibitionCard";
import { useDiscovery } from "./useDiscovery";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * Page d'une salle de la version sans 3D : en-tête (image, nom, progression,
 * quiz), ses expositions, et la navigation entre salles. Tout vient de
 * `src/data` : une nouvelle salle a sa page automatiquement.
 */
export default function RoomView({ roomId }: { roomId: string }) {
  const rooms = getRooms();
  const index = rooms.findIndex((r) => r.id === roomId);
  const room = getRoom(roomId);
  const exhibitions = getExhibitionsByRoom(roomId);
  const previous = index > 0 ? rooms[index - 1] : undefined;
  const next = index < rooms.length - 1 ? rooms[index + 1] : undefined;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const { isDiscovered, revivingId, onPanelClosed } = useDiscovery();

  if (!room) return null;

  const total = exhibitions.length;
  const count = exhibitions.filter((e) => isDiscovered(e.id)).length;
  const complete = total > 0 && count === total;
  const hasQuiz = getQuizByRoom(room.id).length > 0;

  function closePanel() {
    setSelectedId(null);
    onPanelClosed();
  }

  return (
    <main className="relative isolate flex w-full flex-col pb-28">
      <Starfield color={room.color} />

      {/* ─── En-tête de la salle ─── */}
      <header className="relative flex min-h-[70dvh] flex-col justify-end overflow-hidden">
        {/* Même nom que la carte du hall : la carte devient cet en-tête. */}
        <ViewTransition name={`salle-${room.id}`} share="morph" default="none">
          <MemoryImage
            src={room.image}
            alt={room.imageAlt ?? room.name}
            color={room.color}
            roomId={room.id}
            discovered={complete}
            priority
            sizes="100vw"
            className="absolute! inset-0"
          />
        </ViewTransition>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-bg via-bg/40 to-transparent"
        />

        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pt-28 pb-10 sm:px-8 sm:pb-14">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              href="/liste"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-text/25 bg-bg/85 px-5 text-base text-text transition-colors hover:border-accent hover:text-accent ${focusRing}`}
            >
              <Icon name="arrow-left" className="size-4" />
              Retour au hall
            </Link>
            <p className="text-base text-text/80 tabular-nums">
              Salle {index + 1} sur {rooms.length}
            </p>
          </div>

          <h1
            className="font-display text-[clamp(3rem,12vw,8rem)] leading-[0.9] font-bold tracking-tight"
            style={{ color: room.color }}
          >
            {room.name}
          </h1>

          {/* Le guide de la salle : il ne parle qu'au clic. */}
          <RoomGuide room={room} />

          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex w-full max-w-sm flex-col gap-2">
              <p className="flex flex-wrap items-center gap-x-1 text-base">
                <span className="font-semibold tabular-nums">
                  {count}/{total}
                </span>
                expositions découvertes
                {complete && (
                  <span className="inline-flex items-center gap-1 text-muted">
                    · salle ravivée
                    <Icon name="check" className="size-4" style={{ color: room.color }} />
                  </span>
                )}
              </p>
              <div
                role="progressbar"
                aria-label={`Progression de la salle ${room.name}`}
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={count}
                className="h-1.5 overflow-hidden rounded-full bg-text/15"
              >
                <div
                  className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-700"
                  style={{ width: `${total ? (count / total) * 100 : 0}%`, backgroundColor: room.color }}
                />
              </div>
            </div>
            {/* Pas de bouton tant que la salle n'a pas de questions. */}
            {hasQuiz && (
            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className={`fx-cta inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent px-6 text-base font-semibold text-bg transition-colors hover:bg-accent/85 ${focusRing}`}
            >
              Quiz de la salle<span className="sr-only"> {room.name}</span>
              <Icon name="arrow-right" className="size-4" />
            </button>
            )}
          </div>
        </div>
      </header>

      {/* ─── Expositions ─── */}
      <section
        aria-label={`Expositions de la salle ${room.name}`}
        className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-8"
      >
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Pas d'animation d'apparition : les expositions sont visibles
              dès le premier affichage, même en accès direct. */}
          {exhibitions.map((exhibition) => (
            <li
              key={exhibition.id}
              id={`expo-${exhibition.id}`}
              className="scroll-mt-24"
            >
              <ExhibitionCard
                exhibition={exhibition}
                color={room.color}
                discovered={isDiscovered(exhibition.id)}
                reviving={revivingId === exhibition.id}
                onOpen={() => setSelectedId(exhibition.id)}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* ─── Navigation entre salles ─── */}
      <nav
        aria-label="Salles du musée"
        className="mx-auto mt-16 grid w-full max-w-6xl grid-cols-1 gap-4 px-4 sm:grid-cols-3 sm:px-8"
      >
        {previous ? (
          <RoomNavLink href={`/liste/${previous.id}`} label="Salle précédente" name={previous.name} color={previous.color} align="start" />
        ) : (
          <span className="hidden sm:block" />
        )}
        <Link
          href="/liste"
          className={`flex min-h-14 items-center justify-center rounded-2xl border border-text/15 bg-surface/95 px-5 text-base transition-colors hover:border-accent hover:text-accent ${focusRing}`}
        >
          Retour au hall
        </Link>
        {next ? (
          <RoomNavLink href={`/liste/${next.id}`} label="Salle suivante" name={next.name} color={next.color} align="end" />
        ) : (
          // Dernière salle : on termine la visite par l'écran récapitulatif.
          <Link
            href="/liste/bilan"
            className={`fx-cta flex min-h-14 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-display text-lg font-semibold text-bg transition-colors hover:bg-accent/85 sm:justify-end ${focusRing}`}
          >
            {getListe().finish}
            <Icon name="arrow-right" />
          </Link>
        )}
      </nav>

      <ExhibitionPanel exhibitionId={selectedId} onClose={closePanel} />
      {quizOpen && <RoomQuiz roomId={room.id} onClose={() => setQuizOpen(false)} />}
      <PassportBadge />
      <HelpButton />
    </main>
  );
}

function RoomNavLink({
  href,
  label,
  name,
  color,
  align,
}: {
  href: string;
  label: string;
  name: string;
  color: string;
  align: "start" | "end";
}) {
  return (
    <Link
      href={href}
      className={`flex min-h-14 flex-col justify-center gap-0.5 rounded-2xl border border-text/15 bg-surface/95 px-5 py-3 transition-colors hover:border-accent ${
        align === "end" ? "sm:items-end sm:text-right" : ""
      } ${focusRing}`}
    >
      <span className="inline-flex items-center gap-1.5 text-base text-muted">
        {align === "start" && <Icon name="arrow-left" className="size-4" />}
        {label}
        {align === "end" && <Icon name="arrow-right" className="size-4" />}
      </span>
      {/* Gras : contraste suffisant pour toutes les couleurs de salle. */}
      <span className="font-display text-xl font-bold" style={{ color }}>
        {name}
      </span>
    </Link>
  );
}
